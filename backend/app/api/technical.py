from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import httpx
import os
import json
import logging
from datetime import datetime, timezone

from app.database.connection import get_db
from app.models.market import Stock, StockPrice, TechnicalIndicator
from app.models.base import Base

logger = logging.getLogger("backend_technical_api")

router = APIRouter(prefix="/market", tags=["technical"])

AI_ENGINE_URL = os.getenv("AI_ENGINE_URL", "http://localhost:8001")

@router.get("/stocks/{symbol}/technical")
def get_stock_technical_indicators(symbol: str, db: Session = Depends(get_db)):
    # 1. Verify if stock exists
    stock = db.query(Stock).filter(Stock.symbol == symbol).first()
    if not stock:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Saham dengan simbol {symbol} tidak ditemukan."
        )

    # 2. Pull last 100 days of price history (sorted chronologically for indicators)
    prices = db.query(StockPrice).filter(
        StockPrice.stock_id == stock.id
    ).order_by(StockPrice.market_time.asc()).limit(150).all()

    if len(prices) < 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Data historis untuk {symbol} kurang dari 5 baris. Harap tunggu hingga Scheduler mengumpulkan data yang cukup."
        )

    # 3. Format payload for AI Engine
    ohlcv_data = [{
        "timestamp": p.market_time.isoformat(),
        "open": p.open or 0.0,
        "high": p.high or 0.0,
        "low": p.low or 0.0,
        "close": p.close or 0.0,
        "volume": p.volume or 0.0
    } for p in prices]

    payload = {
        "symbol": symbol,
        "ohlcv": ohlcv_data
    }

    # 4. Call AI Engine POST /api/technical/analyze
    try:
        with httpx.Client(timeout=10.0) as client:
            response = client.post(f"{AI_ENGINE_URL}/api/technical/analyze", json=payload)
            
            if response.status_code != 200:
                logger.error(f"AI Engine returned error: {response.text}")
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"AI Engine gagal memproses analisis: {response.text}"
                )
                
            ai_data = response.json()
    except httpx.RequestError as exc:
        logger.error(f"Failed to communicate with AI Engine at {AI_ENGINE_URL}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Engine tidak dapat dihubungi. Pastikan AI Engine menyala."
        )

    # 5. Extract values to upsert into Supabase database
    try:
        # Build dictionary of raw statuses/signals to store as JSON
        signals_payload = {
            "ema": ai_data["ema"],
            "sma": ai_data["sma"],
            "rsi": ai_data["rsi"],
            "macd": ai_data["macd"],
            "atr": ai_data["atr"],
            "adx": ai_data["adx"],
            "vwap": ai_data["vwap"],
            "obv": ai_data["obv"],
            "bollinger": ai_data["bollinger"],
            "stochastic": ai_data["stochastic"],
            "ichimoku": ai_data["ichimoku"],
            "support_resistance": ai_data["support_resistance"],
            "volume_analysis": ai_data["volume_analysis"],
            "trend_analysis": ai_data["trend_analysis"]
        }

        # Check if indicators snapshot already exists for this stock
        db_indicator = db.query(TechnicalIndicator).filter(
            TechnicalIndicator.stock_id == stock.id
        ).first()

        if not db_indicator:
            db_indicator = TechnicalIndicator(stock_id=stock.id)
            db.add(db_indicator)

        # Update values
        db_indicator.ema20 = ai_data["ema"]["ema20"]
        db_indicator.ema50 = ai_data["ema"]["ema50"]
        db_indicator.ema100 = ai_data["ema"]["ema100"]
        db_indicator.ema200 = ai_data["ema"]["ema200"]
        
        db_indicator.sma20 = ai_data["sma"]["sma20"]
        db_indicator.sma50 = ai_data["sma"]["sma50"]
        db_indicator.sma100 = ai_data["sma"]["sma100"]
        db_indicator.sma200 = ai_data["sma"]["sma200"]

        db_indicator.rsi = ai_data["rsi"]["value"]
        db_indicator.macd = ai_data["macd"]["macd"]
        db_indicator.signal = ai_data["macd"]["signal"]
        db_indicator.histogram = ai_data["macd"]["histogram"]
        db_indicator.atr = ai_data["atr"]["value"]
        db_indicator.adx = ai_data["adx"]["adx"]
        db_indicator.vwap = ai_data["vwap"]["value"]
        db_indicator.obv = ai_data["obv"]["value"]

        db_indicator.bollinger_upper = ai_data["bollinger"]["upper"]
        db_indicator.bollinger_middle = ai_data["bollinger"]["middle"]
        db_indicator.bollinger_lower = ai_data["bollinger"]["lower"]

        db_indicator.stochastic_k = ai_data["stochastic"]["k"]
        db_indicator.stochastic_d = ai_data["stochastic"]["d"]

        db_indicator.support1 = ai_data["support_resistance"]["s1"]
        db_indicator.support2 = ai_data["support_resistance"]["s2"]
        db_indicator.resistance1 = ai_data["support_resistance"]["r1"]
        db_indicator.resistance2 = ai_data["support_resistance"]["r2"]

        db_indicator.trend = ai_data["trend_analysis"]["trend"]
        db_indicator.trend_strength = ai_data["trend_analysis"]["trend_strength"]
        db_indicator.volume_spike = ai_data["volume_analysis"]["relative_volume"]

        # Store stringified JSON signals
        db_indicator.signals_data = json.dumps(signals_payload)
        db_indicator.created_at = datetime.now(timezone.utc)

        db.commit()
    except Exception as e:
        logger.error(f"Failed to save technical indicators for {symbol} to database: {e}", exc_info=True)
        db.rollback()
        # We still return the data even if DB write fails, but warn in logger
        pass

    # 6. Return data structured with values, statuses, and signals
    return {
        "symbol": symbol,
        "indicators": signals_payload,
        "last_updated": db_indicator.created_at.isoformat() if db_indicator and db_indicator.created_at else datetime.now(timezone.utc).isoformat()
    }
