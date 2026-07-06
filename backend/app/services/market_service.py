from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime, timezone
from typing import List, Dict, Optional
import uuid

from app.models.market import Stock, StockPrice, MarketSummary, MarketStatusEnum
from app.collector.yahoo_collector import YahooFinanceCollector

class MarketService:
    def __init__(self, db: Session):
        self.db = db

    def get_or_create_stock(self, symbol: str) -> Optional[Stock]:
        """Get a stock from DB or create it by fetching from Yahoo Finance."""
        stock = self.db.query(Stock).filter(Stock.symbol == symbol).first()
        
        if not stock:
            # Fetch from Yahoo
            info = YahooFinanceCollector.get_stock_info(symbol)
            if not info:
                return None
                
            stock = Stock(
                id=str(uuid.uuid4()),
                symbol=info["symbol"],
                company_name=info["company_name"],
                sector=info["sector"],
                industry=info["industry"],
                exchange=info["exchange"],
                currency=info["currency"]
            )
            self.db.add(stock)
            self.db.commit()
            self.db.refresh(stock)
            
        return stock

    def sync_stock_price(self, symbol: str) -> bool:
        """Fetch latest price from Yahoo Finance and save to DB."""
        stock = self.get_or_create_stock(symbol)
        if not stock:
            return False
            
        price_data = YahooFinanceCollector.get_latest_price(symbol)
        if not price_data:
            return False
            
        # Update or create today's price
        # For simplicity, we just add a new record if it's a new minute/day, or update the latest
        # In a real system, you might overwrite the current day's record
        
        new_price = StockPrice(
            id=str(uuid.uuid4()),
            stock_id=stock.id,
            open=price_data["open"],
            high=price_data["high"],
            low=price_data["low"],
            close=price_data["close"],
            adj_close=price_data["adj_close"],
            volume=price_data["volume"],
            price_change=price_data["price_change"],
            price_change_percent=price_data["price_change_percent"],
            market_time=price_data["market_time"]
        )
        
        self.db.add(new_price)
        self.db.commit()
        return True

    def get_stocks_list(self, skip: int = 0, limit: int = 50, search: Optional[str] = None):
        query = self.db.query(Stock)
        if search:
            query = query.filter(
                (Stock.symbol.ilike(f"%{search}%")) | 
                (Stock.company_name.ilike(f"%{search}%"))
            )
            
        total = query.count()
        stocks = query.order_by(Stock.symbol).offset(skip).limit(limit).all()
        
        # Enrich with latest price
        result = []
        for s in stocks:
            latest_price = self.db.query(StockPrice).filter(StockPrice.stock_id == s.id).order_by(desc(StockPrice.market_time)).first()
            result.append({
                "id": s.id,
                "symbol": s.symbol,
                "company_name": s.company_name,
                "sector": s.sector,
                "latest_price": latest_price.close if latest_price else None,
                "price_change": latest_price.price_change if latest_price else None,
                "price_change_percent": latest_price.price_change_percent if latest_price else None,
                "volume": latest_price.volume if latest_price else None,
                "last_update": latest_price.market_time if latest_price else None
            })
            
        return {"total": total, "items": result}

    def sync_stock_history(self, symbol: str, period: str = "1y") -> bool:
        """Fetch historical price data for a stock and save to DB."""
        stock = self.get_or_create_stock(symbol)
        if not stock:
            return False
            
        history = YahooFinanceCollector.get_historical_data(symbol, period=period)
        if not history:
            return False
            
        for h in history:
            # Parse date string to datetime object
            market_time = datetime.strptime(h["date"], "%Y-%m-%d")
            
            # Check if this date's price already exists in DB
            exists = self.db.query(StockPrice).filter(
                StockPrice.stock_id == stock.id,
                StockPrice.market_time == market_time
            ).first()
            
            if not exists:
                new_price = StockPrice(
                    id=str(uuid.uuid4()),
                    stock_id=stock.id,
                    open=h["open"],
                    high=h["high"],
                    low=h["low"],
                    close=h["close"],
                    adj_close=h["close"],
                    volume=h["volume"],
                    price_change=0.0,
                    price_change_percent=0.0,
                    market_time=market_time
                )
                self.db.add(new_price)
                
        self.db.commit()
        return True

    def get_stock_detail(self, symbol: str):
        stock = self.db.query(Stock).filter(Stock.symbol == symbol).first()
        if not stock:
            stock = self.get_or_create_stock(symbol)
            if stock:
                # Sync 1 year of history so technical analysis has enough data points
                self.sync_stock_history(symbol)
            else:
                return None
            
        latest_price = self.db.query(StockPrice).filter(StockPrice.stock_id == stock.id).order_by(desc(StockPrice.market_time)).first()
        
        return {
            "id": stock.id,
            "symbol": stock.symbol,
            "company_name": stock.company_name,
            "sector": stock.sector,
            "industry": stock.industry,
            "exchange": stock.exchange,
            "price_data": {
                "open": latest_price.open if latest_price else None,
                "high": latest_price.high if latest_price else None,
                "low": latest_price.low if latest_price else None,
                "close": latest_price.close if latest_price else None,
                "volume": latest_price.volume if latest_price else None,
                "price_change": latest_price.price_change if latest_price else None,
                "price_change_percent": latest_price.price_change_percent if latest_price else None,
                "last_update": latest_price.market_time if latest_price else None
            } if latest_price else None
        }

    def get_market_summary(self):
        summary = self.db.query(MarketSummary).order_by(desc(MarketSummary.last_update)).first()
        if not summary:
            return {
                "total_gainer": 0,
                "total_loser": 0,
                "total_volume": 0,
                "market_status": "closed",
                "last_update": None
            }
        return {
            "total_gainer": summary.total_gainer,
            "total_loser": summary.total_loser,
            "total_volume": summary.total_volume,
            "market_status": summary.market_status.value,
            "last_update": summary.last_update
        }
