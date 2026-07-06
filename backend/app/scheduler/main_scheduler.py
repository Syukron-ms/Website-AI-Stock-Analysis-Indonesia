from apscheduler.schedulers.background import BackgroundScheduler
from app.jobs.market_jobs import fetch_stock_prices, update_market_summary, cleanup_old_logs

scheduler = BackgroundScheduler()

def start_scheduler():
    # Fetch stock prices every 1 minute
    scheduler.add_job(fetch_stock_prices, 'interval', minutes=1, id='job_fetch_prices', replace_existing=True)
    
    # Update market summary every 2 minutes
    scheduler.add_job(update_market_summary, 'interval', minutes=2, id='job_market_summary', replace_existing=True)
    
    # Cleanup logs every hour
    scheduler.add_job(cleanup_old_logs, 'interval', hours=1, id='job_cleanup_logs', replace_existing=True)
    
    scheduler.start()
    print("Market Data Scheduler started.")

def stop_scheduler():
    scheduler.shutdown()
    print("Market Data Scheduler stopped.")
