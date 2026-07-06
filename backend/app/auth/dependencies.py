from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.auth.auth_service import verify_token
from app.models.user import Profile, StatusEnum

bearer_scheme = HTTPBearer(auto_error=False)

def get_token_from_request(request: Request) -> str | None:
    # First, try to get from HTTPOnly Cookie
    token = request.cookies.get("access_token")
    if token:
        # If stored as "Bearer <token>" in cookie or just "<token>"
        return token.replace("Bearer ", "") if token.startswith("Bearer ") else token
        
    # Fallback to Authorization header if not in cookie
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        return auth_header.replace("Bearer ", "")
        
    return None

def get_current_user(request: Request, db: Session = Depends(get_db)):
    token = get_token_from_request(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    
    payload = verify_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is invalid or expired",
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )
        
    user = db.query(Profile).filter(Profile.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
        
    if user.status != StatusEnum.approved:
        if user.status == StatusEnum.pending:
            detail = "Akun Anda belum disetujui Administrator."
        elif user.status == StatusEnum.rejected:
            detail = "Akun Anda ditolak. Silakan hubungi Administrator."
        elif user.status == StatusEnum.suspended:
            detail = "Akun Anda sedang dinonaktifkan."
        else:
            detail = "Akun tidak aktif."
            
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )
        
    return user

def require_role(role: str):
    def role_checker(current_user: Profile = Depends(get_current_user)):
        if current_user.role.value != role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted. Requires {role} role.",
            )
        return current_user
    return role_checker
