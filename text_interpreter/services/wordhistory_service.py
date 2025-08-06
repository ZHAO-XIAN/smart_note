# text_interpreter/services/wordhistory_service.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from collections import Counter

from database.models import User, Word, UserWord, FavoriteWord
from database.crud.word_crud import word_crud

class WordHistoryService:
    
    async def add_word_query_record(
        self, 
        db: AsyncSession, 
        user_id: int, 
        word: str, 
        structured_data: Dict[str, Any],
        model_used: str = "unknown"
    ) -> Dict[str, Any]:
        """添加單字查詢記錄"""
        
        # 獲取或創建單字
        db_word = await word_crud.get_or_create_word(
            db=db,
            word=word,
            translation=structured_data.get("translation"),
            example_sentence=structured_data.get("example_sentence"),
            synonyms=structured_data.get("synonyms"),
            pronunciation=structured_data.get("pronunciation"),
            parsing_data=structured_data
        )
        
        # 記錄用戶查詢
        user_word = await word_crud.record_user_query(
            db=db,
            user_id=user_id,
            word_id=db_word.id,
            parsing_confidence=structured_data.get("parsing_confidence"),
            model_used=model_used,
            parsing_methods=structured_data.get("parsing_methods_used")
        )
        
        return {
            "id": user_word.id,
            "word": db_word.word,
            "translation": db_word.translation,
            "query_time": user_word.last_queried_at,
            "user_id": user_id,
            "model_used": model_used
        }
    
    async def get_user_word_history(
        self,
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        page_size: int = 20,
        word_filter: Optional[str] = None
    ) -> Dict[str, Any]:
        """獲取用戶單字查詢歷史"""
        return await word_crud.get_user_word_history(db, user_id, page, page_size, word_filter)
    
    async def get_user_word_stats(
        self,
        db: AsyncSession,
        user_id: int,
        days: int = 7
    ) -> Dict[str, Any]:
        """獲取用戶單字查詢統計"""
        # 計算時間範圍
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # 查詢統計數據
        result = await db.execute(
            select(
                func.count(UserWord.id).label('total_queries'),
                func.count(func.distinct(UserWord.word_id)).label('unique_words'),
                func.avg(UserWord.query_count).label('avg_query_per_word')
            ).filter(
                UserWord.user_id == user_id,
                UserWord.last_queried_at >= start_date
            )
        )
        stats = result.first()
        
        # 查詢最常查詢的單字
        top_words_result = await db.execute(
            select(Word.word, UserWord.query_count)
            .join(Word)
            .filter(
                UserWord.user_id == user_id,
                UserWord.last_queried_at >= start_date
            )
            .order_by(desc(UserWord.query_count))
            .limit(10)
        )
        top_words = [{"word": word, "count": count} for word, count in top_words_result]
        
        # 查詢收藏數量
        favorites_result = await db.execute(
            select(func.count(FavoriteWord.id))
            .filter(FavoriteWord.user_id == user_id)
        )
        favorites_count = favorites_result.scalar()
        
        return {
            "total_queries": stats.total_queries or 0,
            "unique_words": stats.unique_words or 0,
            "avg_query_per_word": float(stats.avg_query_per_word or 0),
            "favorites_count": favorites_count or 0,
            "top_words": top_words,
            "period_days": days
        }
    
    async def add_favorite_word(
        self,
        db: AsyncSession,
        user_id: int,
        word: str,
        translation: str,
        ex_sentence: Optional[str] = None,
        similar_words: Optional[List[str]] = None
    ) -> Optional[Dict[str, Any]]:
        """添加收藏單字"""
        
        # 獲取或創建單字
        db_word = await word_crud.get_or_create_word(
            db=db,
            word=word,
            translation=translation
        )
        
        # 檢查是否已收藏
        result = await db.execute(
            select(FavoriteWord).filter(
                FavoriteWord.user_id == user_id,
                FavoriteWord.word_id == db_word.id
            )
        )
        existing_favorite = result.scalar_one_or_none()
        
        if existing_favorite:
            return None  # 已存在
        
        # 創建收藏記錄
        favorite = FavoriteWord(
            user_id=user_id,
            word_id=db_word.id,
            ex_sentence=ex_sentence,
            similar_words=similar_words or []
        )
        
        db.add(favorite)
        await db.commit()
        await db.refresh(favorite)
        
        return {
            "id": favorite.id,
            "word": db_word.word,
            "translation": db_word.translation,
            "user_id": user_id,
            "ex_sentence": ex_sentence,
            "similar_words": similar_words or [],
            "favorited_at": favorite.created_at
        }
    
    async def remove_favorite_word(
        self,
        db: AsyncSession,
        user_id: int,
        word: str
    ) -> bool:
        """移除收藏單字"""
        # 先找到單字
        word_result = await db.execute(
            select(Word).filter(func.lower(Word.word) == word.lower())
        )
        db_word = word_result.scalar_one_or_none()
        
        if not db_word:
            return False
        
        # 找到收藏記錄
        favorite_result = await db.execute(
            select(FavoriteWord).filter(
                FavoriteWord.user_id == user_id,
                FavoriteWord.word_id == db_word.id
            )
        )
        favorite = favorite_result.scalar_one_or_none()
        
        if not favorite:
            return False
        
        # 刪除收藏記錄
        await db.delete(favorite)
        await db.commit()
        return True
    
    async def get_recent_words(
        self,
        db: AsyncSession,
        user_id: int,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """獲取最近查詢的單字"""
        result = await db.execute(
            select(Word.word, Word.translation, UserWord.last_queried_at)
            .join(Word)
            .filter(UserWord.user_id == user_id)
            .order_by(desc(UserWord.last_queried_at))
            .limit(limit)
        )
        
        return [
            {
                "word": word,
                "translation": translation,
                "last_queried_at": last_queried_at
            }
            for word, translation, last_queried_at in result
        ]

wordhistory_service = WordHistoryService()
