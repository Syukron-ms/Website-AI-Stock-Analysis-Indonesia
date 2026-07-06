import pandas as pd
from typing import Dict, Any

def calculate_bollinger_bands(df: pd.DataFrame, period: int = 20, num_std: float = 2.0) -> Dict[str, Any]:
    """
    Calculate Bollinger Bands.
    Returns upper, middle, lower bands, bandwidth, and volatility status.
    """
    if len(df) <= period:
        return {
            "upper": None, "middle": None, "lower": None, "width": None,
            "status": "Insufficient Data", "position": "Neutral"
        }

    close = df['close']
    
    middle = close.rolling(window=period).mean()
    std = close.rolling(window=period).std()
    
    upper = middle + (std * num_std)
    lower = middle - (std * num_std)
    width = (upper - lower) / middle

    mid_val = float(middle.iloc[-1])
    up_val = float(upper.iloc[-1])
    low_val = float(lower.iloc[-1])
    width_val = float(width.iloc[-1])
    current_close = float(close.iloc[-1])

    # Position relative to bands
    position = "Within Bands"
    if current_close >= up_val:
        position = "Above Upper Band (Overbought / Breakout)"
    elif current_close <= low_val:
        position = "Below Lower Band (Oversold / Breakdown)"
    else:
        # Relative position
        pct = (current_close - low_val) / (up_val - low_val.replace(0, 1e-10))
        if pct > 0.7:
            position = "Upper Channel"
        elif pct < 0.3:
            position = "Lower Channel"

    # Status: Check for squeezing (width compression)
    status = "Normal volatility"
    if len(df) >= period + 20:
        avg_width = width.rolling(window=20).mean().iloc[-1]
        if width_val < avg_width * 0.75:
            status = "Squeeze (Potential Breakout)"
        elif width_val > avg_width * 1.3:
            status = "Expansion (High Volatility)"

    return {
        "upper": up_val,
        "middle": mid_val,
        "lower": low_val,
        "width": width_val,
        "status": status,
        "position": position
    }
