from fastapi import APIRouter, HTTPException, Depends
from typing import List
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from database.connection import get_async_db
from services.wordbooks_service import wordbooks_service
from services.user_service import get_current_user
from database.models import User
from models.schemas import (
    WordBookCreate,
    WordBookResponse,
    WordBookUpdate,
    WordBookEntryCreate,
    WordBookEntryUpdate
)

router = APIRouter(prefix="/wordbooks")

# API 端點
@router.get("/", response_model=dict)
async def get_user_wordbooks(
    page: int = 1,
    page_size: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取用戶的所有單字表"""
    try:
        result = await wordbooks_service.get_user_wordbooks(
            db=db,
            user_id=current_user.id,
            page=page,
            page_size=page_size
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"獲取單字表失敗: {str(e)}")

@router.post("/", response_model=dict)
async def create_wordbook(
    wordbook: WordBookCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """創建新單字表"""
    try:
        result = await wordbooks_service.create_wordbook(
            db=db,
            user_id=current_user.id,
            name=wordbook.name,
            description=wordbook.description
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"創建單字表失敗: {str(e)}")

@router.get("/{wordbook_id}", response_model=dict)
async def get_wordbook_detail(
    wordbook_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取單字表詳細信息"""
    try:
        result = await wordbooks_service.get_wordbook_detail(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id
        )
        if not result:
            raise HTTPException(status_code=404, detail="單字表不存在")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"獲取單字表詳細信息失敗: {str(e)}")

@router.put("/{wordbook_id}", response_model=dict)
async def update_wordbook(
    wordbook_id: int,
    wordbook_update: WordBookUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """更新單字表"""
    try:
        result = await wordbooks_service.update_wordbook(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id,
            name=wordbook_update.name,
            description=wordbook_update.description
        )
        if not result:
            raise HTTPException(status_code=404, detail="單字表不存在")
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新單字表失敗: {str(e)}")

@router.delete("/{wordbook_id}")
async def delete_wordbook(
    wordbook_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """刪除單字表"""
    try:
        success = await wordbooks_service.delete_wordbook(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id
        )
        if not success:
            raise HTTPException(status_code=404, detail="單字表不存在")
        return {"message": "單字表已刪除"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"刪除單字表失敗: {str(e)}")

@router.post("/{wordbook_id}/words", response_model=dict)
async def add_word_to_wordbook(
    wordbook_id: int,
    word_entry: WordBookEntryCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """添加單字到單字表"""
    try:
        result = await wordbooks_service.add_word_to_wordbook(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id,
            word=word_entry.word,
            translation=word_entry.translation,
            notes=word_entry.notes,
            mastery_level=word_entry.mastery_level or 1,
            example_sentence=word_entry.example_sentence,
            pronunciation=word_entry.pronunciation
        )
        if not result:
            raise HTTPException(status_code=404, detail="單字表不存在")
        return {
            "message": "單字已添加到單字表",
            "word": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"添加單字失敗: {str(e)}")

@router.delete("/{wordbook_id}/words/{entry_id}")
async def remove_word_from_wordbook(
    wordbook_id: int,
    entry_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """從單字表移除單字"""
    try:
        success = await wordbooks_service.remove_word_from_wordbook(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id,
            entry_id=entry_id
        )
        if not success:
            raise HTTPException(status_code=404, detail="單字或單字表不存在")
        return {"message": "單字已從單字表移除"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"移除單字失敗: {str(e)}")

@router.put("/{wordbook_id}/words/{entry_id}/mastery")
async def update_word_mastery(
    wordbook_id: int,
    entry_id: int,
    mastery_level: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """更新單字掌握程度"""
    try:
        if not (1 <= mastery_level <= 5):
            raise HTTPException(status_code=400, detail="掌握程度必須在 1-5 之間")
            
        result = await wordbooks_service.update_word_mastery(
            db=db,
            user_id=current_user.id,
            wordbook_id=wordbook_id,
            entry_id=entry_id,
            mastery_level=mastery_level
        )
        if not result:
            raise HTTPException(status_code=404, detail="單字或單字表不存在")
        return {
            "message": "單字掌握程度已更新",
            "word": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新掌握程度失敗: {str(e)}")
