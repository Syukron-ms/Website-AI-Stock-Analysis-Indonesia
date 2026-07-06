import pandas as pd
import numpy as np
from typing import Dict, Any

def calculate_obv(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate On-Balance Volume (OBV).
    Returns OBV value and simple trend status.
    """
    if len(df) <= 1:
        return {
            "value": None,
            "status": "Insufficient Data"
        }

    close = df['close']
    volume = df['volume']

    # Sign of close differences: positive if close increases, negative if decreases, 0 if flat
    close_diff = close.diff()
    direction = np.sign(close_diff)
    
    # OBV calculation
    obv_change = direction * volume
    obv_series = obv_change.fillna(0).cumsum()
    obv_val = float(obv_series.iloc[-1])

    # Status: Check if OBV is rising over the last 5 days
    status = "Consolidating Volume"
    if len(df) >= 6:
        prev_obv = float(obv_series.iloc[-6])
        if obv_val > prev_obv:
            status = "Accumulation (Volume Flowing In)"
        elif obv_val < prev_obv:
            status = "Distribution (Volume Flowing Out)"

    return {
        "value": obv_val,
        "status": status
    }
