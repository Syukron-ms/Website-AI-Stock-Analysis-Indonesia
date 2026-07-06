import pandas as pd
from typing import Dict, Any

def calculate_ichimoku(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calculate Ichimoku Cloud indicators.
    Returns tenkan, kijun, senkou_a, senkou_b, chikou (for current day).
    """
    if len(df) <= 52:
        return {
            "tenkan": None, "kijun": None, "senkou_a": None, "senkou_b": None, "chikou": None,
            "status": "Insufficient Data", "signal": "Neutral"
        }

    high = df['high']
    low = df['low']
    close = df['close']

    # 1. Tenkan-sen (Conversion Line): (9-period high + 9-period low) / 2
    high_9 = high.rolling(window=9).max()
    low_9 = low.rolling(window=9).min()
    tenkan = (high_9 + low_9) / 2

    # 2. Kijun-sen (Base Line): (26-period high + 26-period low) / 2
    high_26 = high.rolling(window=26).max()
    low_26 = low.rolling(window=26).min()
    kijun = (high_26 + low_26) / 2

    # 3. Senkou Span A (Leading Span A): (Tenkan + Kijun) / 2, plotted 26 periods ahead.
    # Today's active Senkou A is the value calculated 26 periods ago.
    senkou_a_raw = (tenkan + kijun) / 2
    senkou_a = senkou_a_raw.shift(26)

    # 4. Senkou Span B (Leading Span B): (52-period high + 52-period low) / 2, plotted 26 periods ahead.
    # Today's active Senkou B is the value calculated 26 periods ago.
    high_52 = high.rolling(window=52).max()
    low_52 = low.rolling(window=52).min()
    senkou_b_raw = (high_52 + low_52) / 2
    senkou_b = senkou_b_raw.shift(26)

    # 5. Chikou Span (Lagging Span): Close plotted 26 periods behind
    # For today, the active chikou is the close price 26 periods ago compared to close today.
    # But conventionally, today's value is just close. We can check if close > close.shift(26).
    chikou_val = float(close.iloc[-1]) # Today's close
    prev_close_26 = float(close.iloc[-26]) if len(df) >= 26 else None

    t_val = float(tenkan.iloc[-1])
    k_val = float(kijun.iloc[-1])
    sa_val = float(senkou_a.iloc[-1])
    sb_val = float(senkou_b.iloc[-1])
    current_close = float(close.iloc[-1])

    # Status: Price vs Cloud
    status = "Within Cloud"
    signal = "Neutral"

    if current_close > max(sa_val, sb_val):
        status = "Price Above Cloud (Bullish Support)"
        signal = "Bullish"
    elif current_close < min(sa_val, sb_val):
        status = "Price Below Cloud (Bearish Resistance)"
        signal = "Bearish"
    
    # Kumo Crossover signals
    if t_val > k_val and current_close > max(sa_val, sb_val):
        signal = "Strong Bullish (TK Cross Above Cloud)"

    return {
        "tenkan": t_val,
        "kijun": k_val,
        "senkou_a": sa_val,
        "senkou_b": sb_val,
        "chikou": chikou_val,
        "status": status,
        "signal": signal
    }
