from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class OHLCVRow(BaseModel):
    timestamp: str = Field(..., description="Timestamp of the price bar (ISO format or date string)")
    open: float
    high: float
    low: float
    close: float
    volume: float

class TechnicalAnalyzeRequest(BaseModel):
    symbol: str = Field(..., description="Stock symbol (e.g., BBCA.JK)")
    ohlcv: List[OHLCVRow] = Field(..., description="Chronological list of stock prices")

# Individual indicator schemas for neat structuring
class EMASchema(BaseModel):
    ema20: Optional[float] = None
    ema50: Optional[float] = None
    ema100: Optional[float] = None
    ema200: Optional[float] = None
    status: str
    signal: str

class SMASchema(BaseModel):
    sma20: Optional[float] = None
    sma50: Optional[float] = None
    sma100: Optional[float] = None
    sma200: Optional[float] = None
    status: str
    signal: str

class RSISchema(BaseModel):
    value: Optional[float] = None
    status: str
    signal: str

class MACDSchema(BaseModel):
    macd: Optional[float] = None
    signal: Optional[float] = None
    histogram: Optional[float] = None
    status: str
    signal_direction: str

class ATRSchema(BaseModel):
    value: Optional[float] = None
    status: str

class ADXSchema(BaseModel):
    adx: Optional[float] = None
    plus_di: Optional[float] = None
    minus_di: Optional[float] = None
    status: str

class VWAPSchema(BaseModel):
    value: Optional[float] = None
    status: str

class OBVSchema(BaseModel):
    value: Optional[float] = None
    status: str

class BollingerSchema(BaseModel):
    upper: Optional[float] = None
    middle: Optional[float] = None
    lower: Optional[float] = None
    width: Optional[float] = None
    status: str
    position: str

class StochasticSchema(BaseModel):
    k: Optional[float] = None
    d: Optional[float] = None
    status: str
    signal: str

class IchimokuSchema(BaseModel):
    tenkan: Optional[float] = None
    kijun: Optional[float] = None
    senkou_a: Optional[float] = None
    senkou_b: Optional[float] = None
    chikou: Optional[float] = None
    status: str
    signal: str

class SupportResistanceSchema(BaseModel):
    s1: Optional[float] = None
    s2: Optional[float] = None
    r1: Optional[float] = None
    r2: Optional[float] = None
    status: str

class VolumeAnalysisSchema(BaseModel):
    avg_volume: Optional[float] = None
    relative_volume: Optional[float] = None
    volume_trend: str
    volume_spike: bool

class TrendAnalysisSchema(BaseModel):
    trend: str
    trend_strength: Optional[float] = None
    status: str

class TechnicalAnalyzeResponse(BaseModel):
    symbol: str
    ema: EMASchema
    sma: SMASchema
    rsi: RSISchema
    macd: MACDSchema
    atr: ATRSchema
    adx: ADXSchema
    vwap: VWAPSchema
    obv: OBVSchema
    bollinger: BollingerSchema
    stochastic: StochasticSchema
    ichimoku: IchimokuSchema
    support_resistance: SupportResistanceSchema
    volume_analysis: VolumeAnalysisSchema
    trend_analysis: TrendAnalysisSchema
    processing_time_ms: float
