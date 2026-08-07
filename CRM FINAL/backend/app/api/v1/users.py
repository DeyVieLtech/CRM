from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.schemas.user import AdminUserCreate, AdminPasswordReset
from app.schemas.auth import UserResponse
from app.models.user import User, AuditLog
from app.core.deps import get_current_user, require_role
from app.core.security import hash_password
from app.core.errors import AppError

router = APIRouter()

@router.get("", response_model=list[UserResponse])
async def list_users(
    session: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin", "supervisor"))
):
    result = await session.execute(select(User))
    return result.scalars().all()

@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    request: AdminUserCreate,
    session: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    hashed_pw = hash_password(request.password)
    new_user = User(
        username=request.username,
        email=request.email,
        full_name=request.full_name,
        password_hash=hashed_pw,
        role=request.role,
        team_id=request.team_id
    )
    session.add(new_user)
    await session.commit()
    await session.refresh(new_user)
    return new_user

@router.post("/{user_id}/reset-password")
async def reset_password(
    user_id: int,
    request: AdminPasswordReset,
    session: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    result = await session.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise AppError("CRM-USER-002", "User not found", status.HTTP_404_NOT_FOUND)
        
    user.password_hash = hash_password(request.new_password)
    user.must_change_password = True
    
    audit = AuditLog(user_id=current_user["id"], action="admin_password_reset", target_type="user", target_id=str(user.id))
    session.add(audit)
    await session.commit()
    return {"message": "Password reset successfully. User must change password on next login."}
