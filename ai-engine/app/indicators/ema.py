import pandas as pd
from typing import Dict, Any

def calculate_ema(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Exponential Moving Averages (20, 50, 100, 200) from Close prices.
    Returns values and comparative trend signals.
    """
    if len(df) == 0:
        return {
            "ema20": None, "ema50": None, "ema100": None, "ema200": None,
            "status": "No Data", "signal": "Neutral"
        }

    close_prices = df['close']
    
    # Calculate EMA using standard pandas ewm method
    ema20 = float(close_prices.ewm(span=20, adjust=False).mean().iloc[-1]) if len(df) >= 20 else None
    ema50 = float(close_prices.ewm(span=50, adjust=False).mean().iloc[-1]) if len(df) >= 50 else None
    ema100 = float(close_prices.ewm(span=100, adjust=False).mean().iloc[-1]) if len(df) >= 100 else None
    ema200 = float(close_prices.ewm(span=200, adjust=False).mean().iloc[-1]) if len(df) >= 200 else None

    # Trend logic
    current_close = float(close_prices.iloc[-1])
    status = "Neutral"
    signal = "Neutral"

    if ema20 and ema50:
        if ema20 > ema50:
            status = "EMA20 > EMA50 (Bullish Momentum)"
            signal = "Bullish"
        else:
            status = "EMA20 < EMA50 (Bearish Momentum)"
            signal = "Bearish"
            
    if ema200:
        if current_close > ema200:
            status += " - Above EMA200"
        else:
            status += " - Below EMA200"

    return {
        "ema20": ema20,
        "ema50": ema50,
        "ema100": ema100,
        "ema200": ema200,
        "status": status,
        "signal": signal
    }
