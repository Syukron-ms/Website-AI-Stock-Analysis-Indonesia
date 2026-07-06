import pandas as pd
from typing import Dict, Any

def calculate_macd(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Moving Average Convergence Divergence (MACD).
    Returns macd, signal, histogram values, and signal status.
    """
    if len(df) < 26:
        return {
            "macd": None, "signal": None, "histogram": None,
            "status": "Insufficient Data", "signal_direction": "Neutral"
        }

    close_prices = df['close']
    
    # Calculate Fast and Slow EMAs
    ema12 = close_prices.ewm(span=12, adjust=False).mean()
    ema26 = close_prices.ewm(span=26, adjust=False).mean()
    
    macd_line = ema12 - ema26
    signal_line = macd_line.ewm(span=9, adjust=False).mean()
    histogram = macd_line - signal_line

    m_val = float(macd_line.iloc[-1])
    s_val = float(signal_line.iloc[-1])
    h_val = float(histogram.iloc[-1])

    # Sinyal crossover logic
    status = "Neutral"
    signal_direction = "Neutral"

    # Check for crossover in last 2 candles
    if len(df) >= 27:
        prev_macd = float(macd_line.iloc[-2])
        prev_signal = float(signal_line.iloc[-2])
        
        if prev_macd <= prev_signal and m_val > s_val:
            status = "Bullish Crossover"
            signal_direction = "Bullish"
        elif prev_macd >= prev_signal and m_val < s_val:
            status = "Bearish Crossover"
            signal_direction = "Bearish"
        else:
            # Persistent states
            if m_val > s_val:
                status = "Bullish Territory"
                signal_direction = "Bullish Bias"
            else:
                status = "Bearish Territory"
                signal_direction = "Bearish Bias"

    return {
        "macd": m_val,
        "signal": s_val,
        "histogram": h_val,
        "status": status,
        "signal_direction": signal_direction
    }
