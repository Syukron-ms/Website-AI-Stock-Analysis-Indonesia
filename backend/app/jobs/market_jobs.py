import time
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal
from app.services.market_service import MarketService
from app.models.market import SchedulerLog, JobStatusEnum, MarketSummary, MarketStatusEnum
import traceback
from sqlalchemy import desc

# Standard list of symbols for testing. In production, this would be fetched from a comprehensive list.
TEST_SYMBOLS = ["BBCA.JK", "BBRI.JK", "BMRI.JK", "TLKM.JK", "ASII.JK", "BRIS.JK", "ANTM.JK", "GOTO.JK"]

def run_job(job_name: str, job_func):
    db: Session = SessionLocal()
    start_time = time.time()
    status = JobStatusEnum.running
    message = "Job started"
    
    # We log the start (optional, usually we just log the finish)
    # Let's just log the final result to keep it clean.
    try:
        result_msg = job_func(db)
        status = JobStatusEnum.success
        message = result_msg
    except Exception as e:
        status = JobStatusEnum.failed
        message = f"Error: {str(e)}\n{traceback.format_exc()}"
    finally:
        duration = time.time() - start_time
        # Create log
        log = SchedulerLog(
            job_name=job_name,
            status=status,
            duration=duration,
            message=message
        )
        db.add(log)
        db.commit()
        db.close()

def _fetch_stock_prices(db: Session) -> str:
    service = MarketService(db)
    success_count = 0
    fail_count = 0
    
    for symbol in TEST_SYMBOLS:
        if service.sync_stock_price(symbol):
            success_count += 1
        else:
            fail_count += 1
            
    return f"Synced {success_count} stocks. Failed {fail_count}."

def fetch_stock_prices():
    run_job("fetch_stock_prices", _fetch_stock_prices)

def _update_market_summary(db: Session) -> str:
    # Simplified mock logic: count gainers/losers based on today's price change
    # In a real app, query `stock_prices` for the latest market_time
    service = MarketService(db)
    stocks_data = service.get_stocks_list(limit=100)
    
    gainers = 0
    losers = 0
    total_volume = 0
    
    for item in stocks_data.get("items", []):
        change = item.get("price_change") or 0
        if change > 0:
            gainers += 1
        elif change < 0:
            losers += 1
        total_volume += (item.get("volume") or 0)
        
    summary = MarketSummary(
        total_gainer=gainers,
        total_loser=losers,
        total_volume=total_volume,
        market_status=MarketStatusEnum.open # or dynamically check time
    )
    db.add(summary)
    db.commit()
    
    return f"Market summary updated. Gainers: {gainers}, Losers: {losers}"

def update_market_summary():
    run_job("update_market_summary", _update_market_summary)

def _cleanup_old_logs(db: Session) -> str:
    # Keep only the last 1000 logs
    total_logs = db.query(SchedulerLog).count()
    if total_logs > 1000:
        # Get the ID of the 1000th newest log
        nth_log = db.query(SchedulerLog).order_by(desc(SchedulerLog.created_at)).offset(1000).first()
        if nth_log:
            deleted = db.query(SchedulerLog).filter(SchedulerLog.created_at <= nth_log.created_at).delete()
            db.commit()
            return f"Cleaned up {deleted} old logs."
    return "No logs needed cleanup."

def cleanup_old_logs():
    run_job("cleanup_old_logs", _cleanup_old_logs)
