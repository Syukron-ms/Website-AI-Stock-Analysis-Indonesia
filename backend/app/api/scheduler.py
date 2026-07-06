from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional

from app.database.connection import get_db
from app.models.market import SchedulerLog
from app.scheduler.main_scheduler import scheduler
from app.jobs.market_jobs import fetch_stock_prices, update_market_summary

router = APIRouter(prefix="/scheduler", tags=["scheduler"])

@router.get("/status")
def get_scheduler_status(db: Session = Depends(get_db)):
    is_running = scheduler.running
    jobs = scheduler.get_jobs()
    
    job_details = []
    for j in jobs:
        job_details.append({
            "id": j.id,
            "name": j.name,
            "next_run_time": j.next_run_time
        })
        
    # Get last logs
    last_logs = db.query(SchedulerLog).order_by(desc(SchedulerLog.created_at)).limit(5).all()
    
    return {
        "is_running": is_running,
        "active_jobs": job_details,
        "recent_logs": [{
            "job_name": log.job_name,
            "status": log.status.value,
            "duration": log.duration,
            "message": log.message,
            "created_at": log.created_at
        } for log in last_logs]
    }

@router.post("/run/{job_name}")
def run_job_manually(job_name: str, background_tasks: BackgroundTasks):
    if job_name == "fetch_stock_prices":
        background_tasks.add_task(fetch_stock_prices)
        return {"message": "Job 'fetch_stock_prices' triggered in background."}
    elif job_name == "update_market_summary":
        background_tasks.add_task(update_market_summary)
        return {"message": "Job 'update_market_summary' triggered in background."}
    else:
        raise HTTPException(status_code=404, detail="Job not found")
