# text_interpreter/services/words_service.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, or_, and_
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from collections import Counter

from database.models import Word, UserWord, FavoriteWord, User
from database.crud.word_crud import word_crud

class WordsService:
    
    async def search_words(
        self,
        db: AsyncSession,
        user_id: int,
        query: str = "",
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """搜索用戶查詢過的單字"""
        
        # 構建基礎查詢
        base_query = select(UserWord, Word).join(Word).filter(UserWord.user_id == user_id)
        
        # 添加搜索條件
        if query:
            base_query = base_query.filter(
                or_(
                    Word.word.ilike(f"%{query}%"),
                    Word.translation.ilike(f"%{query}%")
                )
            )
        
        # 計算總數
        count_result = await db.execute(
            select(func.count()).select_from(base_query.subquery())
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        paginated_query = base_query.order_by(desc(UserWord.last_queried_at))
        paginated_query = paginated_query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(paginated_query)
        words = []
        
        for user_word, word in result:
            # 檢查是否收藏
            fav_result = await db.execute(
                select(FavoriteWord).filter(
                    and_(
                        FavoriteWord.user_id == user_id,
                        FavoriteWord.word_id == word.id
                    )
                )
            )
            is_favorited = fav_result.scalar_one_or_none() is not None
            
            words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "query_count": user_word.query_count,
                "last_queried": user_word.last_queried_at,
                "mastery_level": 1,  # 如果需要可以擴展
                "is_favorited": is_favorited,
                "pronunciation": word.pronunciation,
                "example_sentence": word.example_sentence
            })
        
        return {
            "words": words,
            "total_count": total_count,
            "page": page,
            "page_size": page_size,
            "query": query
        }
    
    async def get_word_detail(
        self,
        db: AsyncSession,
        user_id: int,
        word_id: int
    ) -> Optional[Dict[str, Any]]:
        """獲取單字詳細信息"""
        
        # 獲取單字基本信息
        word_result = await db.execute(select(Word).filter(Word.id == word_id))
        word = word_result.scalar_one_or_none()
        
        if not word:
            return None
        
        # 獲取用戶查詢記錄
        user_word_result = await db.execute(
            select(UserWord).filter(
                and_(
                    UserWord.user_id == user_id,
                    UserWord.word_id == word_id
                )
            )
        )
        user_word = user_word_result.scalar_one_or_none()
        
        # 檢查是否收藏
        fav_result = await db.execute(
            select(FavoriteWord).filter(
                and_(
                    FavoriteWord.user_id == user_id,
                    FavoriteWord.word_id == word_id
                )
            )
        )
        favorite = fav_result.scalar_one_or_none()
        
        return {
            "id": word.id,
            "word": word.word,
            "translation": word.translation,
            "definition": word.definition,
            "example_sentence": word.example_sentence,
            "pronunciation": word.pronunciation,
            "synonyms": word.synonyms,
            "parsing_data": word.parsing_data,
            "query_count": user_word.query_count if user_word else 0,
            "last_queried": user_word.last_queried_at if user_word else None,
            "model_used": user_word.model_used if user_word else None,
            "parsing_confidence": user_word.parsing_confidence if user_word else None,
            "is_favorited": favorite is not None,
            "favorite_notes": favorite.ex_sentence if favorite else None,
            "similar_words": favorite.similar_words if favorite else [],
            "created_at": word.created_at,
            "updated_at": word.updated_at
        }
    
    async def search_all_words(
        self,
        db: AsyncSession,
        query: str = "",
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """搜索所有單字（不限用戶）"""
        
        # 構建搜索查詢
        base_query = select(Word)
        
        if query:
            base_query = base_query.filter(
                or_(
                    Word.word.ilike(f"%{query}%"),
                    Word.translation.ilike(f"%{query}%")
                )
            )
        
        # 計算總數
        count_result = await db.execute(
            select(func.count()).select_from(base_query.subquery())
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        paginated_query = base_query.order_by(Word.word)
        paginated_query = paginated_query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(paginated_query)
        words = []
        
        for word in result.scalars():
            words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "definition": word.definition,
                "example_sentence": word.example_sentence,
                "pronunciation": word.pronunciation,
                "synonyms": word.synonyms,
                "created_at": word.created_at
            })
        
        return {
            "words": words,
            "total_count": total_count,
            "page": page,
            "page_size": page_size,
            "query": query
        }
    
    async def get_popular_words(
        self,
        db: AsyncSession,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """獲取熱門單字"""
        
        query = select(
            Word,
            func.count(UserWord.id).label('query_count'),
            func.count(func.distinct(UserWord.user_id)).label('user_count')
        ).join(UserWord).group_by(Word.id).order_by(
            desc('query_count')
        ).limit(limit)
        
        result = await db.execute(query)
        popular_words = []
        
        for word, query_count, user_count in result:
            popular_words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "pronunciation": word.pronunciation,
                "query_count": query_count,
                "user_count": user_count,
                "example_sentence": word.example_sentence
            })
        
        return popular_words
    
    async def get_word_learning_stats(
        self,
        db: AsyncSession,
        user_id: int
    ) -> Dict[str, Any]:
        """獲取用戶單字學習統計"""
        
        # 總查詢單字數
        total_words_result = await db.execute(
            select(func.count(UserWord.id)).filter(UserWord.user_id == user_id)
        )
        total_words = total_words_result.scalar()
        
        # 總查詢次數
        total_queries_result = await db.execute(
            select(func.sum(UserWord.query_count)).filter(UserWord.user_id == user_id)
        )
        total_queries = total_queries_result.scalar() or 0
        
        # 收藏單字數
        favorites_result = await db.execute(
            select(func.count(FavoriteWord.id)).filter(FavoriteWord.user_id == user_id)
        )
        favorites_count = favorites_result.scalar()
        
        # 本週新查詢單字
        one_week_ago = datetime.utcnow() - timedelta(days=7)
        weekly_new_words_result = await db.execute(
            select(func.count(UserWord.id)).filter(
                and_(
                    UserWord.user_id == user_id,
                    UserWord.created_at >= one_week_ago
                )
            )
        )
        weekly_new_words = weekly_new_words_result.scalar()
        
        # 最常查詢的單字（前5個）
        frequent_words_query = select(
            Word.word,
            Word.translation,
            UserWord.query_count
        ).join(Word).filter(UserWord.user_id == user_id).order_by(
            desc(UserWord.query_count)
        ).limit(5)
        
        frequent_result = await db.execute(frequent_words_query)
        frequent_words = []
        
        for word, translation, count in frequent_result:
            frequent_words.append({
                "word": word,
                "translation": translation,
                "query_count": count
            })
        
        return {
            "total_words": total_words,
            "total_queries": total_queries,
            "favorites_count": favorites_count,
            "weekly_new_words": weekly_new_words,
            "frequent_words": frequent_words,
            "avg_queries_per_word": round(total_queries / total_words, 2) if total_words > 0 else 0
        }
    
    async def get_recent_words(
        self,
        db: AsyncSession,
        user_id: int,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """獲取最近查詢的單字"""
        
        query = select(UserWord, Word).join(Word).filter(
            UserWord.user_id == user_id
        ).order_by(desc(UserWord.last_queried_at)).limit(limit)
        
        result = await db.execute(query)
        recent_words = []
        
        for user_word, word in result:
            recent_words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "last_queried": user_word.last_queried_at,
                "query_count": user_word.query_count
            })
        
        return recent_words
    
    async def get_words_by_frequency(
        self,
        db: AsyncSession,
        user_id: int,
        min_queries: int = 3,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """獲取查詢頻率高的單字"""
        
        query = select(UserWord, Word).join(Word).filter(
            and_(
                UserWord.user_id == user_id,
                UserWord.query_count >= min_queries
            )
        ).order_by(desc(UserWord.query_count)).limit(limit)
        
        result = await db.execute(query)
        frequent_words = []
        
        for user_word, word in result:
            frequent_words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "query_count": user_word.query_count,
                "last_queried": user_word.last_queried_at,
                "model_used": user_word.model_used
            })
        
        return frequent_words

words_service = WordsService()
