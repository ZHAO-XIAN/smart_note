from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, List
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from database.connection import get_async_db
from services.words_service import words_service
from services.user_service import get_current_user
from database.models import User
from models.schemas import (
    WordSearchResults,
    WordDetailResponse,
    PopularWordResponse
)

router = APIRouter(prefix="/words")

@router.get("/search", response_model=dict)
async def search_user_words(
    query: Optional[str] = Query("", description="搜索關鍵字"),
    page: int = Query(1, ge=1, description="頁碼"),
    page_size: int = Query(20, ge=1, le=100, description="每頁數量"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """搜索用戶查詢過的單字"""
    try:
        result = await words_service.search_words(
            db=db,
            user_id=current_user.id,
            query=query,
            page=page,
            page_size=page_size
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"搜索單字失敗: {str(e)}"
        )

@router.get("/all/search", response_model=dict)
async def search_all_words(
    query: Optional[str] = Query("", description="搜索關鍵字"),
    page: int = Query(1, ge=1, description="頁碼"),
    page_size: int = Query(20, ge=1, le=100, description="每頁數量"),
    db: AsyncSession = Depends(get_async_db)
):
    """搜索所有單字（不限用戶）"""
    try:
        result = await words_service.search_all_words(
            db=db,
            query=query,
            page=page,
            page_size=page_size
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"搜索所有單字失敗: {str(e)}"
        )

@router.get("/popular", response_model=List[dict])
async def get_popular_words_endpoint(
    limit: int = Query(20, ge=1, le=100, description="返回數量限制"),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取熱門單字（全平台統計）"""
    try:
        popular_words = await words_service.get_popular_words(
            db=db,
            limit=limit
        )
        return popular_words
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取熱門單字失敗: {str(e)}"
        )

@router.get("/stats/learning")
async def get_learning_stats_endpoint(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取學習統計"""
    try:
        stats = await words_service.get_word_learning_stats(
            db=db,
            user_id=current_user.id
        )
        return {
            "user_id": current_user.id,
            "username": current_user.username,
            "learning_stats": stats,
            "generated_at": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取學習統計失敗: {str(e)}"
        )

@router.get("/recent")
async def get_recent_words_endpoint(
    limit: int = Query(10, ge=1, le=50, description="返回數量限制"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取最近查詢的單字"""
    try:
        recent_words = await words_service.get_recent_words(
            db=db,
            user_id=current_user.id,
            limit=limit
        )
        return {
            "recent_words": recent_words,
            "count": len(recent_words)
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取最近單字失敗: {str(e)}"
        )

@router.get("/frequent")
async def get_frequent_words_endpoint(
    min_queries: int = Query(3, ge=1, description="最小查詢次數"),
    limit: int = Query(50, ge=1, le=100, description="返回數量限制"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取查詢頻率高的單字"""
    try:
        frequent_words = await words_service.get_words_by_frequency(
            db=db,
            user_id=current_user.id,
            min_queries=min_queries,
            limit=limit
        )
        return {
            "frequent_words": frequent_words,
            "count": len(frequent_words),
            "min_queries": min_queries
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取高頻單字失敗: {str(e)}"
        )

@router.get("/{word_id}/detail")
async def get_word_detail_endpoint(
    word_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取單字詳細信息"""
    try:
        word_detail = await words_service.get_word_detail(
            db=db,
            user_id=current_user.id,
            word_id=word_id
        )
        
        if not word_detail:
            raise HTTPException(status_code=404, detail="單字不存在")
        
        return word_detail
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取單字詳細信息失敗: {str(e)}"
        )
