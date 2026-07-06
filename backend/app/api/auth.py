from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import uuid

from app.database.connection import get_db
from app.models.user import Profile, LoginSession, StatusEnum, RoleEnum
from app.models.activity import ActivityLog
from app.auth.auth_service import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    verify_token
)
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/auth", tags=["auth"])

class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: UserRegister, db: Session = Depends(get_db)):
    db_user = db.query(Profile).filter(Profile.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_pwd = get_password_hash(user.password)
    
    # Determine role (first user becomes admin, rest are members)
    is_first_user = db.query(Profile).count() == 0
    role = RoleEnum.admin if is_first_user else RoleEnum.member
    
    new_user = Profile(
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        hashed_password=hashed_pwd,
        role=role,
        status=StatusEnum.approved if is_first_user else StatusEnum.pending
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log activity
    log = ActivityLog(user_id=new_user.id, action="REGISTER", description="User requested membership")
    db.add(log)
    db.commit()
    
    return {"message": "Membership request submitted successfully", "status": new_user.status}

@router.post("/login")
def login_user(user: UserLogin, response: Response, request: Request, db: Session = Depends(get_db)):
    db_user = db.query(Profile).filter(Profile.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    if db_user.status == StatusEnum.pending:
        raise HTTPException(status_code=403, detail="Akun Anda belum disetujui Administrator.")
    elif db_user.status == StatusEnum.rejected:
        raise HTTPException(status_code=403, detail="Akun Anda ditolak. Silakan hubungi Administrator.")
    elif db_user.status == StatusEnum.suspended:
        raise HTTPException(status_code=403, detail="Akun Anda sedang dinonaktifkan.")
        
    # Generate tokens
    access_token = create_access_token(data={"sub": str(db_user.id), "role": db_user.role.value})
    refresh_token = create_refresh_token(data={"sub": str(db_user.id), "role": db_user.role.value})
    
    # Get token expiration as datetime
    exp_timestamp = verify_token(refresh_token)["exp"]
    expired_at_datetime = datetime.fromtimestamp(exp_timestamp, tz=timezone.utc)
    
    # Create login session
    session = LoginSession(
        user_id=db_user.id,
        refresh_token=refresh_token,
        ip_address=request.client.host if request.client else None,
        device=request.headers.get("User-Agent"),
        user_agent=request.headers.get("User-Agent"),
        expired_at=expired_at_datetime
    )
    db.add(session)
    
    # Log activity
    log = ActivityLog(user_id=db_user.id, action="LOGIN", description="User logged in")
    db.add(log)
    db.commit()
    
    # Set cookies
    response.set_cookie(
        key="access_token",
        value=f"Bearer {access_token}",
        httponly=True,
        samesite="lax",
        secure=False, # Set to True in production with HTTPS
        max_age=1800 # 30 mins
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=604800 # 7 days
    )
    
    return {
        "message": "Login successful",
        "user": {
            "id": db_user.id,
            "full_name": db_user.full_name,
            "email": db_user.email,
            "role": db_user.role,
            "status": db_user.status
        }
    }

@router.post("/logout")
def logout_user(response: Response, request: Request, db: Session = Depends(get_db)):
    refresh_token = request.cookies.get("refresh_token")
    if refresh_token:
        session = db.query(LoginSession).filter(LoginSession.refresh_token == refresh_token).first()
        if session:
            # Log activity
            log = ActivityLog(user_id=session.user_id, action="LOGOUT", description="User logged out")
            db.add(log)
            db.delete(session)
            db.commit()
            
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return {"message": "Logged out successfully"}

@router.post("/refresh")
def refresh_token(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Refresh token missing")
        
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
        
    session = db.query(LoginSession).filter(LoginSession.refresh_token == token).first()
    if not session:
        raise HTTPException(status_code=401, detail="Session expired or revoked")
        
    # Generate new access token
    access_token = create_access_token(data={"sub": str(session.user_id)})
    
    # Set new cookie
    response.set_cookie(
        key="access_token",
        value=f"Bearer {access_token}",
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=1800
    )
    
    return {"message": "Token refreshed"}

class ForgotPassword(BaseModel):
    email: EmailStr

class ResetPassword(BaseModel):
    token: str
    new_password: str

@router.post("/forgot-password")
def forgot_password(data: ForgotPassword, db: Session = Depends(get_db)):
    from app.services.email_service import send_reset_password_email
    
    user = db.query(Profile).filter(Profile.email == data.email).first()
    if not user:
        # We don't want to leak whether an email exists or not
        return {"message": "If the email is registered, a reset link will be sent."}
        
    # Create a short-lived token for reset
    reset_token = create_access_token(data={"sub": str(user.id), "type": "reset"}, expires_delta=timedelta(minutes=15))
    
    # Send email
    send_reset_password_email(user.email, reset_token)
    
    # Log
    log = ActivityLog(user_id=user.id, action="FORGOT_PASSWORD", description="User requested password reset")
    db.add(log)
    db.commit()
    
    return {"message": "If the email is registered, a reset link will be sent."}

@router.post("/reset-password")
def reset_password(data: ResetPassword, db: Session = Depends(get_db)):
    payload = verify_token(data.token)
    if not payload or payload.get("type") != "reset":
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
        
    user_id = payload.get("sub")
    user = db.query(Profile).filter(Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Update password
    user.hashed_password = get_password_hash(data.new_password)
    
    # Log
    log = ActivityLog(user_id=user.id, action="RESET_PASSWORD", description="User reset their password")
    db.add(log)
    db.commit()
    
    return {"message": "Password has been successfully reset"}

