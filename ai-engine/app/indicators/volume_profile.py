import pandas as pd
import numpy as np
from typing import Dict, Any

def calculate_volume_profile(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Perform Volume Analysis.
    Returns average volume, relative volume, volume trend, and volume spike flag.
    """
    if len(df) == 0 or 'volume' not in df:
        return {
            "avg_volume": None, "relative_volume": None, "volume_trend": "No Data",
            "volume_spike": False
        }

    volume = df['volume']
    current_volume = float(volume.iloc[-1])
    
    # 20-day rolling average volume
    avg_vol = float(volume.rolling(window=20).mean().iloc[-1]) if len(df) >= 20 else float(volume.mean())
    
    # Relative Volume (ratio of current volume to average volume)
    rel_vol = float(current_volume / avg_vol) if avg_vol > 0 else 0.0

    # Volume Spike: true if current volume is at least double the average volume
    volume_spike = bool(rel_vol >= 2.0)

    # Volume Trend (based on whether 5-day average volume is higher than 20-day average volume)
    volume_trend = "Consolidating"
    if len(df) >= 20:
        vol_sma5 = volume.rolling(window=5).mean().iloc[-1]
        vol_sma20 = volume.rolling(window=20).mean().iloc[-1]
        if vol_sma5 > vol_sma20 * 1.1:
            volume_trend = "Increasing (Rising Activity)"
        elif vol_sma5 < vol_sma20 * 0.9:
            volume_trend = "Decreasing (Declining Activity)"

    return {
        "avg_volume": avg_vol,
        "relative_volume": rel_vol,
        "volume_trend": volume_trend,
        "volume_spike": volume_spike
    }
