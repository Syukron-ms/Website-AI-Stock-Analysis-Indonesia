from fastapi import APIRouter, HTTPException, status
import time
import logging
import pandas as pd
from typing import List

from app.schemas.technical import TechnicalAnalyzeRequest, TechnicalAnalyzeResponse
from app.indicators.sma import calculate_sma
from app.indicators.ema import calculate_ema
from app.indicators.rsi import calculate_rsi
from app.indicators.macd import calculate_macd
from app.indicators.atr import calculate_atr
from app.indicators.adx import calculate_adx
from app.indicators.vwap import calculate_vwap
from app.indicators.obv import calculate_obv
from app.indicators.bollinger import calculate_bollinger_bands
from app.indicators.stochastic import calculate_stochastic
from app.indicators.ichimoku import calculate_ichimoku
from app.indicators.support_resistance import calculate_support_resistance
from app.indicators.volume_profile import calculate_volume_profile
from app.indicators.trend import calculate_trend_analysis

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("technical_analysis_api")

router = APIRouter(prefix="/api/technical", tags=["technical"])

@router.post("/analyze", response_model=TechnicalAnalyzeResponse)
def analyze_technical(request: TechnicalAnalyzeRequest):
    start_time = time.time()
    logger.info(f"Received technical analysis request for symbol: {request.symbol}")

    # Validate input length
    if len(request.ohlcv) < 5:
        logger.warning(f"Insufficient OHLCV data points ({len(request.ohlcv)}) for symbol: {request.symbol}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Data OHLCV kurang. Minimal dibutuhkan 5 baris data, sedangkan Anda mengirimkan {len(request.ohlcv)} baris."
        )

    try:
        # Convert Pydantic request model to Pandas DataFrame
        data = {
            "timestamp": [row.timestamp for row in request.ohlcv],
            "open": [row.open for row in request.ohlcv],
            "high": [row.high for row in request.ohlcv],
            "low": [row.low for row in request.ohlcv],
            "close": [row.close for row in request.ohlcv],
            "volume": [row.volume for row in request.ohlcv],
        }
        df = pd.DataFrame(data)
        
        # Ensure chronological order (oldest to newest)
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df = df.sort_values(by='timestamp').reset_index(drop=True)

        # Run calculations
        logger.info(f"Calculating technical indicators for {request.symbol} with {len(df)} rows")
        
        sma_res = calculate_sma(df)
        ema_res = calculate_ema(df)
        rsi_res = calculate_rsi(df)
        macd_res = calculate_macd(df)
        atr_res = calculate_atr(df)
        adx_res = calculate_adx(df)
        vwap_res = calculate_vwap(df)
        obv_res = calculate_obv(df)
        bb_res = calculate_bollinger_bands(df)
        stoch_res = calculate_stochastic(df)
        ichimoku_res = calculate_ichimoku(df)
        sr_res = calculate_support_resistance(df)
        vol_res = calculate_volume_profile(df)
        trend_res = calculate_trend_analysis(df)

        elapsed_ms = (time.time() - start_time) * 1000.0
        logger.info(f"Successfully calculated indicators for {request.symbol} in {elapsed_ms:.2f} ms")

        # Map response structure
        return TechnicalAnalyzeResponse(
            symbol=request.symbol,
            ema=ema_res,
            sma=sma_res,
            rsi=rsi_res,
            macd=macd_res,
            atr=atr_res,
            adx=adx_res,
            vwap=vwap_res,
            obv=obv_res,
            bollinger=bb_res,
            stochastic=stoch_res,
            ichimoku=ichimoku_res,
            support_resistance=sr_res,
            volume_analysis=vol_res,
            trend_analysis=trend_res,
            processing_time_ms=elapsed_ms
        )

    except Exception as e:
        logger.error(f"Error occurred during technical analysis of {request.symbol}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Terjadi kesalahan internal saat menghitung indikator teknikal: {str(e)}"
        )
