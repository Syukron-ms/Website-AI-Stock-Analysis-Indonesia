import pandas as pd
from typing import Dict, Any

def calculate_rsi(df: pd.DataFrame, period: int = 14) -> Dict[str, Any]:
    """
    Calculate Relative Strength Index (RSI) using Wilder's smoothing method.
    Returns RSI value, status (Oversold, Neutral, Overbought), and signal.
    """
    if len(df) <= period:
        return {
            "value": None,
            "status": "Insufficient Data",
            "signal": "Neutral"
        }

    close_prices = df['close']
    delta = close_prices.diff()
    
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    
    # Wilder's smoothing using ewm with com = period - 1
    avg_gain = gain.ewm(com=period - 1, adjust=False).mean()
    avg_loss = loss.ewm(com=period - 1, adjust=False).mean()
    
    # Handle division by zero
    rs = avg_gain / avg_loss.replace(0, 1e-10)
    rsi_series = 100 - (100 / (1 + rs))
    rsi_val = float(rsi_series.iloc[-1])

    # Status & Signal Logic
    status = "Neutral"
    signal = "Neutral"

    if rsi_val >= 70:
        status = "Overbought"
        signal = "Bearish (Overvalued)"
    elif rsi_val <= 30:
        status = "Oversold"
        signal = "Bullish (Undervalued)"
    else:
        status = "Neutral"
        # Determine slight bullish or bearish bias based on 50 midline
        if rsi_val > 50:
            signal = "Neutral-Bullish Bias"
        elif rsi_val < 50:
            signal = "Neutral-Bearish Bias"

    return {
        "value": rsi_val,
        "status": status,
        "signal": signal
    }
