from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import Base
import uuid
import enum

class MarketStatusEnum(str, enum.Enum):
    open = "open"
    closed = "closed"

class JobStatusEnum(str, enum.Enum):
    success = "success"
    failed = "failed"
    running = "running"

class Stock(Base):
    __tablename__ = "stocks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    symbol = Column(String, unique=True, index=True, nullable=False)
    company_name = Column(String, nullable=True)
    sector = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    exchange = Column(String, nullable=True)
    currency = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    prices = relationship("StockPrice", back_populates="stock", cascade="all, delete-orphan")

class StockPrice(Base):
    __tablename__ = "stock_prices"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    stock_id = Column(String, ForeignKey("stocks.id", ondelete="CASCADE"), nullable=False)
    open = Column(Float, nullable=True)
    high = Column(Float, nullable=True)
    low = Column(Float, nullable=True)
    close = Column(Float, nullable=True)
    adj_close = Column(Float, nullable=True)
    volume = Column(Float, nullable=True)
    price_change = Column(Float, nullable=True)
    price_change_percent = Column(Float, nullable=True)
    market_time = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    stock = relationship("Stock", back_populates="prices")

class MarketSummary(Base):
    __tablename__ = "market_summary"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    total_gainer = Column(Integer, default=0)
    total_loser = Column(Integer, default=0)
    total_volume = Column(Float, default=0)
    market_status = Column(Enum(MarketStatusEnum), default=MarketStatusEnum.closed)
    last_update = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class SchedulerLog(Base):
    __tablename__ = "scheduler_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    job_name = Column(String, nullable=False)
    status = Column(Enum(JobStatusEnum), nullable=False)
    duration = Column(Float, nullable=True) # in seconds
    message = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class TechnicalIndicator(Base):
    __tablename__ = "technical_indicators"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    stock_id = Column(String, ForeignKey("stocks.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # EMAs
    ema20 = Column(Float, nullable=True)
    ema50 = Column(Float, nullable=True)
    ema100 = Column(Float, nullable=True)
    ema200 = Column(Float, nullable=True)
    
    # SMAs
    sma20 = Column(Float, nullable=True)
    sma50 = Column(Float, nullable=True)
    sma100 = Column(Float, nullable=True)
    sma200 = Column(Float, nullable=True)
    
    # Core Indicators
    rsi = Column(Float, nullable=True)
    macd = Column(Float, nullable=True)
    signal = Column(Float, nullable=True)
    histogram = Column(Float, nullable=True)
    atr = Column(Float, nullable=True)
    adx = Column(Float, nullable=True)
    vwap = Column(Float, nullable=True)
    obv = Column(Float, nullable=True)
    
    # Bollinger Bands
    bollinger_upper = Column(Float, nullable=True)
    bollinger_middle = Column(Float, nullable=True)
    bollinger_lower = Column(Float, nullable=True)
    
    # Stochastic
    stochastic_k = Column(Float, nullable=True)
    stochastic_d = Column(Float, nullable=True)
    
    # Pivot Points Support / Resistance
    support1 = Column(Float, nullable=True)
    support2 = Column(Float, nullable=True)
    resistance1 = Column(Float, nullable=True)
    resistance2 = Column(Float, nullable=True)
    
    # Trend Analysis
    trend = Column(String, nullable=True)
    trend_strength = Column(Float, nullable=True)
    
    # Volume Analysis
    volume_spike = Column(Float, nullable=True) # Represents relative volume
    
    # Full indicator signals JSON payload (for AI Recommendation / UI details)
    signals_data = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    stock = relationship("Stock")

