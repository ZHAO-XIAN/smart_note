# text_interpreter/database/crud/user_crud.py
from sqlalchemy.orm import Session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..models import User
from typing import Optional

class UserCRUD:
    
    async def get_user_by_username(self, db: AsyncSession, username: str) -> Optional[User]:
        """根據用戶名獲取用戶"""
        result = await db.execute(select(User).filter(User.username == username))
        return result.scalar_one_or_none()
    
    async def get_user_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """根據 Email 獲取用戶"""
        result = await db.execute(select(User).filter(User.email == email))
        return result.scalar_one_or_none()
    
    async def create_user(self, db: AsyncSession, username: str, email: str, hashed_password: str) -> User:
        """創建新用戶"""
        db_user = User(
            username=username,
            email=email,
            hashed_password=hashed_password
        )
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)
        return db_user
    
    async def update_user(self, db: AsyncSession, user: User) -> User:
        """更新用戶資訊"""
        await db.commit()
        await db.refresh(user)
        return user

user_crud = UserCRUD()
