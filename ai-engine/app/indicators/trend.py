import pandas as pd
from typing import Dict, Any
from app.indicators.adx import calculate_adx

def calculate_trend_analysis(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Trend direction and Trend Strength.
    Combines price action relative to EMAs and ADX.
    """
    if len(df) < 50:
        return {
            "trend": "Insufficient Data",
            "trend_strength": None,
            "status": "Neutral"
        }

    close = df['close']
    current_close = float(close.iloc[-1])
    
    # Calculate EMA 20, 50, and 200
    ema20 = close.ewm(span=20, adjust=False).mean().iloc[-1]
    ema50 = close.ewm(span=50, adjust=False).mean().iloc[-1]
    ema200 = close.ewm(span=200, adjust=False).mean().iloc[-1] if len(df) >= 200 else None

    # Trend Direction logic
    trend = "Sideways"
    if ema200:
        if current_close > ema200 and ema20 > ema50:
            trend = "Bullish"
        elif current_close < ema200 and ema20 < ema50:
            trend = "Bearish"
        else:
            trend = "Sideways / Transitional"
    else:
        # Fallback to EMA20 vs EMA50
        if ema20 > ema50 * 1.01:
            trend = "Bullish"
        elif ema20 < ema50 * 0.99:
            trend = "Bearish"

    # Trend Strength using ADX
    trend_strength = 0.0
    adx_status = "Weak Trend"
    try:
        adx_result = calculate_adx(df)
        if adx_result["adx"] is not None:
            trend_strength = adx_result["adx"]
            # ADX standard thresholds
            if trend_strength >= 50:
                adx_status = "Very Strong Trend"
            elif trend_strength >= 25:
                adx_status = "Strong Trend"
            elif trend_strength >= 20:
                adx_status = "Moderate Trend"
            else:
                adx_status = "Weak or No Trend"
    except Exception:
        pass

    return {
        "trend": trend,
        "trend_strength": trend_strength,
        "status": adx_status
    }
