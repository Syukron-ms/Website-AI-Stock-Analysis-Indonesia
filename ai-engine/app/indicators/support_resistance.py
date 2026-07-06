import pandas as pd
from typing import Dict, Any

def calculate_support_resistance(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Support and Resistance levels (S1, S2, R1, R2) using 20-day Pivot Points.
    Returns levels and position analysis.
    """
    if len(df) < 20:
        # Fallback to current values if less than 20 candles
        if len(df) > 0:
            h = float(df['high'].max())
            l = float(df['low'].min())
            c = float(df['close'].iloc[-1])
        else:
            return {
                "s1": None, "s2": None, "r1": None, "r2": None,
                "status": "No Data"
            }
    else:
        # Standard 20-day rolling high/low for swing pivots
        h = float(df['high'].rolling(window=20).max().iloc[-1])
        l = float(df['low'].rolling(window=20).min().iloc[-1])
        c = float(df['close'].iloc[-1])

    pivot = (h + l + c) / 3
    r1 = (2 * pivot) - l
    s1 = (2 * pivot) - h
    r2 = pivot + (h - l)
    s2 = pivot - (h - l)

    # Position relative to support / resistance
    status = "Price in Pivot Range"
    if c >= r2:
        status = "Price Above Resistance 2 (Extremely Bullish Breakout)"
    elif c >= r1:
        status = "Price Above Resistance 1 (Bullish Bias)"
    elif c <= s2:
        status = "Price Below Support 2 (Extremely Bearish Breakdown)"
    elif c <= s1:
        status = "Price Below Support 1 (Bearish Bias)"

    return {
        "s1": s1,
        "s2": s2,
        "r1": r1,
        "r2": r2,
        "status": status
    }
