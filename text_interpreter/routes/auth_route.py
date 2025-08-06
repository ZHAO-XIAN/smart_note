from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

from database.connection import get_async_db
from database.crud.user_crud import user_crud
from services.user_service import user_service, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
from models.schemas import UserCreate, UserLogin, Token, UserOut

router = APIRouter(prefix="/api")

@router.post("/register", response_model=dict)
async def register_user(
    user: UserCreate,
    db: AsyncSession = Depends(get_async_db)
):
    """註冊新用戶"""
    # 檢查用戶名是否存在
    existing_user = await user_crud.get_user_by_username(db, user.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用戶名已存在"
        )
    
    # 檢查 email 是否存在
    existing_email = await user_crud.get_user_by_email(db, user.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="電子郵件已被使用"
        )
    
    # 創建新用戶
    hashed_password = user_service.get_password_hash(user.password)
    db_user = await user_crud.create_user(
        db=db,
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    
    return {
        "message": "用戶註冊成功",
        "username": db_user.username,
        "email": db_user.email
    }

@router.post("/login", response_model=Token)
async def login_user(
    user: UserLogin,
    db: AsyncSession = Depends(get_async_db)
):
    """用戶登入"""
    authenticated_user = await user_service.authenticate_user(db, user.username, user.password)
    if not authenticated_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用戶名或密碼錯誤",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = user_service.create_access_token(
        data={"sub": authenticated_user.username}, 
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserOut)
async def read_users_me(current_user = Depends(get_current_user)):
    """獲取當前用戶資訊"""
    return UserOut(
        username=current_user.username,
        email=current_user.email,
        created_at=current_user.created_at
    )
