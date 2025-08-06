from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from datetime import datetime

from services.wordhistory_service import wordhistory_service
from database.connection import get_async_db
from services.user_service import get_current_user
from models.schemas import (
    WordHistoryResponse,
    WordStatsResponse,
    FavoriteWordCreate,
    RecentWordResponse
)

router = APIRouter(prefix="/history")

@router.get("/words", response_model=WordHistoryResponse)
async def get_user_word_history_endpoint(
    page: int = Query(1, ge=1, description="頁碼"),
    page_size: int = Query(20, ge=1, le=100, description="每頁數量"),
    word_filter: Optional[str] = Query(None, description="單字篩選"),
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取用戶的單字查詢記錄"""
    try:
        result = await wordhistory_service.get_user_word_history(
            db=db,
            user_id=current_user.id,
            page=page,
            page_size=page_size,
            word_filter=word_filter
        )
        
        return WordHistoryResponse(
            records=result["records"],
            total_count=result["total_count"],
            page=result["page"],
            page_size=result["page_size"]
        )
    except Exception as e:
        import traceback
        print(f"❌ Word history error: {str(e)}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=500,
            detail=f"獲取查詢記錄失敗: {str(e)}"
        )

@router.get("/stats", response_model=WordStatsResponse)
async def get_user_word_stats_endpoint(
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取用戶的單字查詢統計"""
    try:
        stats = await wordhistory_service.get_user_word_stats(
            db=db,
            user_id=current_user.id,
            days=7
        )
        
        return WordStatsResponse(
            total_queries=stats["total_queries"],
            unique_words=stats["unique_words"],
            favorite_count=stats["favorites_count"],
            most_queried_words=stats["top_words"],
            daily_stats=[]  # 可後續實現
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取統計資料失敗: {str(e)}"
        )

@router.post("/favorite")
async def add_favorite_word_endpoint(
    favorite_word: FavoriteWordCreate,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """收藏單字"""
    try:
        result = await wordhistory_service.add_favorite_word(
            db=db,
            user_id=current_user.id,
            word=favorite_word.word,
            translation=favorite_word.translation,
            ex_sentence=favorite_word.ex_sentence,
            similar_words=favorite_word.similar_words
        )
        
        if result is None:
            raise HTTPException(
                status_code=400,
                detail="該單字已在收藏清單中"
            )
        
        return {
            "message": "單字已成功收藏",
            "favorite": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"收藏單字失敗: {str(e)}"
        )

@router.delete("/favorite/{word}")
async def remove_favorite_word_endpoint(
    word: str,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """取消收藏單字"""
    try:
        result = await wordhistory_service.remove_favorite_word(
            db=db,
            user_id=current_user.id,
            word=word
        )
        
        if not result:
            raise HTTPException(
                status_code=404,
                detail="收藏記錄不存在"
            )
        
        return {
            "message": "已取消收藏該單字",
            "word": word
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"取消收藏失敗: {str(e)}"
        )

@router.get("/recent", response_model=RecentWordResponse)
async def get_recent_words_endpoint(
    limit: int = Query(10, ge=1, le=50, description="返回數量限制"),
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取最近查詢的單字"""
    try:
        recent_words = await wordhistory_service.get_recent_words(
            db=db,
            user_id=current_user.id,
            limit=limit
        )
        
        return RecentWordResponse(
            recent_words=recent_words,
            limit=limit
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取最近查詢失敗: {str(e)}"
        )

@router.get("/favorites")
async def get_user_favorites(
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取用戶的收藏單字列表"""
    try:
        from sqlalchemy import select
        from database.models import FavoriteWord, Word
        
        result = await db.execute(
            select(FavoriteWord, Word)
            .join(Word)
            .filter(FavoriteWord.user_id == current_user.id)
            .order_by(FavoriteWord.created_at.desc())
        )
        
        favorites = []
        for favorite, word in result:
            favorites.append({
                "id": favorite.id,
                "word": word.word,
                "translation": word.translation,
                "ex_sentence": favorite.ex_sentence,
                "similar_words": favorite.similar_words,
                "favorited_at": favorite.created_at
            })
        
        return {
            "favorites": favorites,
            "total_count": len(favorites)
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"獲取收藏清單失敗: {str(e)}"
        )
