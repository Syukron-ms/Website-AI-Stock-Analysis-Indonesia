from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional

from app.database.connection import get_db
from app.auth.dependencies import get_current_user, require_role
from app.models.user import Profile, StatusEnum, RoleEnum
from app.models.activity import ActivityLog
from pydantic import BaseModel

router = APIRouter(prefix="/admin", tags=["admin"])

class StatusUpdate(BaseModel):
    status: StatusEnum

@router.get("/users")
def get_users(
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = None,
    status: Optional[StatusEnum] = None,
    db: Session = Depends(get_db), 
    admin: Profile = Depends(require_role(RoleEnum.admin.value))
):
    query = db.query(Profile)
    
    if search:
        query = query.filter(
            (Profile.full_name.ilike(f"%{search}%")) |
            (Profile.email.ilike(f"%{search}%"))
        )
    if status:
        query = query.filter(Profile.status == status)
        
    total = query.count()
    users = query.order_by(desc(Profile.created_at)).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [{
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "status": u.status,
            "created_at": u.created_at
        } for u in users]
    }

@router.patch("/users/{user_id}/status")
def update_user_status(
    user_id: str, 
    update_data: StatusUpdate, 
    db: Session = Depends(get_db), 
    admin: Profile = Depends(require_role(RoleEnum.admin.value))
):
    user = db.query(Profile).filter(Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot change your own status")
        
    old_status = user.status
    user.status = update_data.status
    
    # Log activity
    log = ActivityLog(
        user_id=admin.id, 
        action="UPDATE_USER_STATUS", 
        description=f"Admin changed user {user.email} status from {old_status} to {update_data.status}"
    )
    db.add(log)
    db.commit()
    
    return {"message": f"User status updated to {update_data.status}"}

@router.get("/logs")
def get_activity_logs(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db), 
    admin: Profile = Depends(require_role(RoleEnum.admin.value))
):
    total = db.query(ActivityLog).count()
    logs = db.query(ActivityLog).order_by(desc(ActivityLog.created_at)).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [{
            "id": l.id,
            "user_id": l.user_id,
            "action": l.action,
            "description": l.description,
            "created_at": l.created_at,
            "user_email": l.user.email if l.user else "System"
        } for l in logs]
    }
