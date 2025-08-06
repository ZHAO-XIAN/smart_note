# text_interpreter/database/crud/word_crud.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from ..models import Word, UserWord, FavoriteWord
from typing import Optional, List, Dict, Any
from datetime import datetime

class WordCRUD:
    
    async def get_or_create_word(self, db: AsyncSession, word: str, **kwargs) -> Word:
        """獲取或創建單字"""
        result = await db.execute(select(Word).filter(func.lower(Word.word) == word.lower()))
        db_word = result.scalar_one_or_none()
        
        if not db_word:
            # 創建新單字
            db_word = Word(word=word, **kwargs)
            db.add(db_word)
            await db.commit()
            await db.refresh(db_word)
        else:
            # 更新現有單字的資料（如果提供了新資料）
            updated = False
            for key, value in kwargs.items():
                if hasattr(db_word, key) and value is not None:
                    # 只更新空值或者提供更完整的資料
                    current_value = getattr(db_word, key)
                    if current_value is None or (isinstance(current_value, str) and not current_value.strip()):
                        setattr(db_word, key, value)
                        updated = True
            
            if updated:
                db_word.updated_at = datetime.utcnow()
                await db.commit()
                await db.refresh(db_word)
        
        return db_word
    
    async def record_user_query(self, db: AsyncSession, user_id: int, word_id: int, **query_data) -> UserWord:
        """記錄用戶查詢"""
        result = await db.execute(
            select(UserWord).filter(UserWord.user_id == user_id, UserWord.word_id == word_id)
        )
        user_word = result.scalar_one_or_none()
        
        if user_word:
            user_word.query_count += 1
            user_word.last_queried_at = datetime.utcnow()
            # 更新解析數據
            if 'parsing_confidence' in query_data:
                user_word.parsing_confidence = query_data['parsing_confidence']
            if 'model_used' in query_data:
                user_word.model_used = query_data['model_used']
            if 'parsing_methods' in query_data:
                user_word.parsing_methods = query_data['parsing_methods']
        else:
            user_word = UserWord(
                user_id=user_id,
                word_id=word_id,
                query_count=1,
                last_queried_at=datetime.utcnow(),
                created_at=datetime.utcnow(),
                **query_data
            )
            db.add(user_word)
        
        await db.commit()
        await db.refresh(user_word)
        return user_word
    
    async def get_user_word_history(self, db: AsyncSession, user_id: int, 
                                  page: int = 1, page_size: int = 20, 
                                  word_filter: Optional[str] = None) -> Dict[str, Any]:
        """獲取用戶單字查詢歷史"""
        # 基礎查詢條件
        base_query = select(UserWord).join(Word).filter(UserWord.user_id == user_id)
        
        if word_filter:
            base_query = base_query.filter(Word.word.ilike(f"%{word_filter}%"))
        
        # 計算總數 - 修復計數查詢
        count_query = select(func.count(UserWord.id)).select_from(
            UserWord.__table__.join(Word.__table__)
        ).filter(UserWord.user_id == user_id)
        
        if word_filter:
            count_query = count_query.filter(Word.word.ilike(f"%{word_filter}%"))
            
        count_result = await db.execute(count_query)
        total_count = count_result.scalar()
        
        # 數據查詢
        query = select(UserWord, Word).join(Word).filter(UserWord.user_id == user_id)
        
        if word_filter:
            query = query.filter(Word.word.ilike(f"%{word_filter}%"))
        
        # 分頁查詢
        query = query.order_by(desc(UserWord.last_queried_at))
        query = query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(query)
        records = []
        
        for user_word, word in result:
            # 檢查是否收藏
            fav_result = await db.execute(
                select(FavoriteWord).filter(
                    FavoriteWord.user_id == user_id, 
                    FavoriteWord.word_id == word.id
                )
            )
            is_favorited = fav_result.scalar_one_or_none() is not None
            
            records.append({
                "id": user_word.id,
                "word": word.word,
                "translation": word.translation,
                "example_sentence": word.example_sentence,  # 添加例句
                "pronunciation": word.pronunciation,  # 添加發音
                "synonyms": word.synonyms,  # 添加同義詞
                "definition": word.definition,  # 添加定義
                "query_count": user_word.query_count,
                "queried_at": user_word.last_queried_at,  # 使用更清楚的欄位名
                "query_time": user_word.last_queried_at,  # 保持相容性
                "last_queried_at": user_word.last_queried_at,  # 多種欄位名支援
                "created_at": user_word.created_at,  # 添加創建時間
                "user_id": str(user_id),  # 添加缺失的 user_id 欄位
                "is_favorited": is_favorited,
                "is_favorite": is_favorited,  # 多種欄位名支援
                "parsing_confidence": user_word.parsing_confidence,
                "model_used": user_word.model_used,
                "parsing_methods": user_word.parsing_methods  # 添加解析方法
            })
        
        return {
            "records": records,
            "total_count": total_count,
            "page": page,
            "page_size": page_size
        }

word_crud = WordCRUD()
