import yfinance as yf
from typing import List, Dict, Any, Optional
import pandas as pd
from datetime import datetime

class YahooFinanceCollector:
    @staticmethod
    def get_stock_info(symbol: str) -> Optional[Dict[str, Any]]:
        """Fetch general information about a stock."""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            
            # Handling case where ticker might not exist or data is empty
            if not info or 'regularMarketPrice' not in info and 'currentPrice' not in info:
                # Sometimes fallback is needed
                history = ticker.history(period="1d")
                if history.empty:
                    return None
            
            return {
                "symbol": symbol,
                "company_name": info.get("longName") or info.get("shortName") or symbol,
                "sector": info.get("sector"),
                "industry": info.get("industry"),
                "exchange": info.get("exchange"),
                "currency": info.get("currency")
            }
        except Exception as e:
            print(f"Error fetching info for {symbol}: {e}")
            return None

    @staticmethod
    def get_latest_price(symbol: str) -> Optional[Dict[str, Any]]:
        """Fetch the latest price data for a stock (1-day period)."""
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period="1d")
            
            if df.empty:
                return None
                
            latest = df.iloc[-1]
            prev_close = ticker.info.get("previousClose")
            
            current_close = float(latest["Close"])
            
            # Calculate price change
            price_change = 0.0
            price_change_percent = 0.0
            if prev_close:
                price_change = current_close - float(prev_close)
                price_change_percent = (price_change / float(prev_close)) * 100
                
            return {
                "symbol": symbol,
                "open": float(latest["Open"]),
                "high": float(latest["High"]),
                "low": float(latest["Low"]),
                "close": current_close,
                "adj_close": current_close, # yfinance history() returns adj close if auto_adjust=True (default)
                "volume": float(latest["Volume"]),
                "price_change": price_change,
                "price_change_percent": price_change_percent,
                "market_time": latest.name # Pandas timestamp
            }
        except Exception as e:
            print(f"Error fetching latest price for {symbol}: {e}")
            return None

    @staticmethod
    def get_historical_data(symbol: str, period: str = "1mo") -> List[Dict[str, Any]]:
        """Fetch historical price data."""
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period)
            
            if df.empty:
                return []
                
            history = []
            for date, row in df.iterrows():
                history.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "open": float(row["Open"]),
                    "high": float(row["High"]),
                    "low": float(row["Low"]),
                    "close": float(row["Close"]),
                    "volume": float(row["Volume"])
                })
            return history
        except Exception as e:
            print(f"Error fetching history for {symbol}: {e}")
            return []
