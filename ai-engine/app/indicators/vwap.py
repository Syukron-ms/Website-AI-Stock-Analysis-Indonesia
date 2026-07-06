import pandas as pd
from typing import Dict, Any

def calculate_vwap(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Volume Weighted Average Price (VWAP).
    Returns value and comparison with current Close price.
    """
    if len(df) == 0 or 'volume' not in df or 'close' not in df:
        return {
            "value": None,
            "status": "Insufficient Data"
        }

    close = df['close']
    volume = df['volume']
    high = df['high']
    low = df['low']

    # Typical Price
    typical_price = (high + low + close) / 3

    # Cumulative calculations
    cum_tp_vol = (typical_price * volume).cumsum()
    cum_vol = volume.cumsum()

    vwap_series = cum_tp_vol / cum_vol.replace(0, 1e-10)
    vwap_val = float(vwap_series.iloc[-1])
    current_close = float(close.iloc[-1])

    # Status: Price vs VWAP (Support/Resistance)
    status = "Price at VWAP"
    if current_close > vwap_val * 1.01:
        status = "Price Above VWAP (Bullish Support)"
    elif current_close < vwap_val * 0.99:
        status = "Price Below VWAP (Bearish Resistance)"

    return {
        "value": vwap_val,
        "status": status
    }
