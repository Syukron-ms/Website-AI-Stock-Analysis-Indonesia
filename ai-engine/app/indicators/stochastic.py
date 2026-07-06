import pandas as pd
from typing import Dict, Any

def calculate_stochastic(df: pd.DataFrame, period: int = 14, k_smooth: int = 3, d_smooth: int = 3) -> Dict[str, Any]:
    """
    Calculate Stochastic Oscillator (%K and %D).
    Returns stochastic_k, stochastic_d, and status/signals.
    """
    if len(df) <= period + k_smooth + d_smooth:
        return {
            "k": None, "d": None,
            "status": "Insufficient Data", "signal": "Neutral"
        }

    close = df['close']
    high = df['high']
    low = df['low']

    # Lowest low & Highest high over period (usually 14 days)
    low_min = low.rolling(window=period).min()
    high_max = high.rolling(window=period).max()

    # Raw %K
    raw_k = 100 * (close - low_min) / (high_max - low_min.replace(0, 1e-10))
    
    # Smooth %K (usually 3-day SMA)
    k_series = raw_k.rolling(window=k_smooth).mean()
    
    # %D (usually 3-day SMA of smoothed %K)
    d_series = k_series.rolling(window=d_smooth).mean()

    k_val = float(k_series.iloc[-1])
    d_val = float(d_series.iloc[-1])

    # Status: Overbought / Oversold / Crossovers
    status = "Neutral"
    signal = "Neutral"

    if k_val >= 80:
        status = "Overbought"
    elif k_val <= 20:
        status = "Oversold"

    # Check crossover for signal
    prev_k = float(k_series.iloc[-2])
    prev_d = float(d_series.iloc[-2])

    if prev_k <= prev_d and k_val > d_val:
        signal = "Bullish Cross"
    elif prev_k >= prev_d and k_val < d_val:
        signal = "Bearish Cross"
    else:
        if k_val > d_val:
            signal = "Bullish Bias"
        else:
            signal = "Bearish Bias"

    return {
        "k": k_val,
        "d": d_val,
        "status": status,
        "signal": signal
    }
