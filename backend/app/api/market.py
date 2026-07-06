from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database.connection import get_db
from app.services.market_service import MarketService
from app.models.market import StockPrice
from sqlalchemy import desc

router = APIRouter(prefix="/market", tags=["market"])

@router.get("/stocks")
def get_stocks(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    service = MarketService(db)
    return service.get_stocks_list(skip=skip, limit=limit, search=search)

@router.get("/stocks/{symbol}")
def get_stock_detail(symbol: str, db: Session = Depends(get_db)):
    service = MarketService(db)
    stock = service.get_stock_detail(symbol)
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")
    return stock

@router.get("/stocks/{symbol}/history")
def get_stock_history(
    symbol: str,
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db)
):
    service = MarketService(db)
    stock = service.get_or_create_stock(symbol)
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")
        
    prices = db.query(StockPrice).filter(
        StockPrice.stock_id == stock.id
    ).order_by(desc(StockPrice.market_time)).limit(days).all()
    
    return {
        "symbol": symbol,
        "history": [{
            "open": p.open,
            "high": p.high,
            "low": p.low,
            "close": p.close,
            "volume": p.volume,
            "market_time": p.market_time
        } for p in prices]
    }

@router.get("/summary")
def get_market_summary(db: Session = Depends(get_db)):
    service = MarketService(db)
    return service.get_market_summary()
