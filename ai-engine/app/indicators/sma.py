import pandas as pd
from typing import Dict, Any, Optional

def calculate_sma(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Simple Moving Averages (20, 50, 100, 200) from Close prices.
    Returns values and comparative trend signals.
    """
    if len(df) == 0:
        return {
            "sma20": None, "sma50": None, "sma100": None, "sma200": None,
            "status": "No Data", "signal": "Neutral"
        }

    close_prices = df['close']
    
    sma20 = float(close_prices.rolling(window=20).mean().iloc[-1]) if len(df) >= 20 else None
    sma50 = float(close_prices.rolling(window=50).mean().iloc[-1]) if len(df) >= 50 else None
    sma100 = float(close_prices.rolling(window=100).mean().iloc[-1]) if len(df) >= 100 else None
    sma200 = float(close_prices.rolling(window=200).mean().iloc[-1]) if len(df) >= 200 else None

    # Determine relative trend based on SMA crossovers
    current_close = float(close_prices.iloc[-1])
    status = "Neutral"
    signal = "Neutral"

    if sma20 and sma50:
        if sma20 > sma50:
            status = "Golden Cross / Uptrend Short-term"
            signal = "Bullish"
        else:
            status = "Death Cross / Downtrend Short-term"
            signal = "Bearish"
            
    if sma200:
        if current_close > sma200:
            status += " (Above Long-term Trendline)"
        else:
            status += " (Below Long-term Trendline)"

    return {
        "sma20": sma20,
        "sma50": sma50,
        "sma100": sma100,
        "sma200": sma200,
        "status": status,
        "signal": signal
    }
