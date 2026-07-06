from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.auth.dependencies import get_current_user, require_role
from app.models.user import Profile

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("/")
def get_profile(current_user: Profile = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "status": current_user.status,
        "phone": current_user.phone,
        "avatar_url": current_user.avatar_url
    }
