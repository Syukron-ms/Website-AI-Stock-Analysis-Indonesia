import pandas as pd
from typing import Dict, Any

def calculate_atr(df: pd.DataFrame, period: int = 14) -> Dict[str, Any]:
    """
    Calculate Average True Range (ATR) 14.
    Returns value and volatility status.
    """
    if len(df) <= period:
        return {
            "value": None,
            "status": "Insufficient Data"
        }

    high = df['high']
    low = df['low']
    close = df['close']

    high_low = high - low
    high_close_prev = (high - close.shift()).abs()
    low_close_prev = (low - close.shift()).abs()

    tr = pd.concat([high_low, high_close_prev, low_close_prev], axis=1).max(axis=1)
    
    # Wilder's smoothing for ATR
    atr_series = tr.ewm(com=period - 1, adjust=False).mean()
    atr_val = float(atr_series.iloc[-1])

    # Status: compare current ATR with 20-day average ATR to check if volatility is expanding
    status = "Normal Volatility"
    if len(df) >= 20 + period:
        avg_atr = atr_series.rolling(window=20).mean().iloc[-1]
        if atr_val > avg_atr * 1.2:
            status = "High Volatility (Expanding)"
        elif atr_val < avg_atr * 0.8:
            status = "Low Volatility (Consolidating)"

    return {
        "value": atr_val,
        "status": status
    }
