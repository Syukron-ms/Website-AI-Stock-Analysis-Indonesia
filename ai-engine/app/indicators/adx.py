import pandas as pd
import numpy as np
from typing import Dict, Any

def calculate_adx(df: pd.DataFrame, period: int = 14) -> Dict[str, Any]:
    """
    Calculate Average Directional Index (ADX) 14.
    Returns adx, plus_di, minus_di, and trend strength status.
    """
    if len(df) <= period * 2:
        return {
            "adx": None, "plus_di": None, "minus_di": None,
            "status": "Insufficient Data"
        }

    high = df['high']
    low = df['low']
    close = df['close']

    # Up/Down moves
    upmove = high.diff()
    downmove = low.diff()

    plus_dm = np.where((upmove > downmove) & (upmove > 0), upmove, 0.0)
    minus_dm = np.where((downmove > upmove) & (downmove > 0), downmove, 0.0)

    # True Range (same as in ATR)
    high_low = high - low
    high_close_prev = (high - close.shift()).abs()
    low_close_prev = (low - close.shift()).abs()
    tr = pd.concat([high_low, high_close_prev, low_close_prev], axis=1).max(axis=1)

    # Smoothed elements using Wilder's EMA (com = period - 1)
    tr_smoothed = tr.ewm(com=period - 1, adjust=False).mean()
    plus_di_series = 100 * pd.Series(plus_dm, index=df.index).ewm(com=period - 1, adjust=False).mean() / tr_smoothed.replace(0, 1e-10)
    minus_di_series = 100 * pd.Series(minus_dm, index=df.index).ewm(com=period - 1, adjust=False).mean() / tr_smoothed.replace(0, 1e-10)

    # Directional Index (DX)
    dx = 100 * (plus_di_series - minus_di_series).abs() / (plus_di_series + minus_di_series).replace(0, 1e-10)
    adx_series = dx.ewm(com=period - 1, adjust=False).mean()

    adx_val = float(adx_series.iloc[-1])
    plus_di_val = float(plus_di_series.iloc[-1])
    minus_di_val = float(minus_di_series.iloc[-1])

    # Trend Strength Status
    status = "Weak Trend"
    if adx_val >= 25:
        status = "Strong Trend"
        if plus_di_val > minus_di_val:
            status += " (Bullish Bias)"
        else:
            status += " (Bearish Bias)"
    else:
        status = "Weak / Sideways Trend"

    return {
        "adx": adx_val,
        "plus_di": plus_di_val,
        "minus_di": minus_di_val,
        "status": status
    }
