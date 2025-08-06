# text_interpreter/services/wordbooks_service.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_
from datetime import datetime
from typing import Dict, List, Optional, Any

from database.models import User, Word, WordBook, WordBookEntry
from database.crud.word_crud import word_crud

class WordBooksService:
    
    async def create_wordbook(
        self,
        db: AsyncSession,
        user_id: int,
        name: str,
        description: Optional[str] = None
    ) -> Dict[str, Any]:
        """創建新的單字本"""

        # 檢查同名單字本是否存在
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.user_id == user_id,
                    WordBook.name == name
                )
            )
        )
        # result 是一個 SQLAlchemy 的結果集，使用 scalar_one_or_none() 來獲取單個結果或 None
        existing_wordbook = result.scalar_one_or_none()
        
        if existing_wordbook:
            raise ValueError(f"單字本 '{name}' 已存在")
        
        # 創建新單字本
        wordbook = WordBook(
            user_id=user_id,
            name=name,
            description=description
        )
        
        # 添加到資料庫
        db.add(wordbook)
        await db.commit()
        await db.refresh(wordbook)
        
        return {
            "id": wordbook.id,
            "name": wordbook.name,
            "description": wordbook.description,
            "created_at": wordbook.created_at,
            "updated_at": wordbook.updated_at,
            "user_id": user_id,
            "word_count": 0
        }
    
    async def get_user_wordbooks(
        self,
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """獲取用戶的所有單字本"""
        
        # 計算 user_id 的單字本總數
        count_result = await db.execute(
            select(func.count(WordBook.id)).filter(WordBook.user_id == user_id)
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        query = select(WordBook).filter(WordBook.user_id == user_id)
        # 將查詢結果按照 WordBook.updated_at 欄位「由新到舊」排序。
        query = query.order_by(desc(WordBook.updated_at))
        # 根據 page_size 以及當前的page 來準確讀取要找的資料
        query = query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(query)
        wordbooks = []
        
        for wordbook in result.scalars():
            # 計算單字數量
            word_count_result = await db.execute(
                select(func.count(WordBookEntry.id)).filter(
                    WordBookEntry.wordbook_id == wordbook.id
                )
            )
            word_count = word_count_result.scalar()
            
            wordbooks.append({
                "id": wordbook.id,
                "name": wordbook.name,
                "description": wordbook.description,
                "created_at": wordbook.created_at,
                "updated_at": wordbook.updated_at,
                "word_count": word_count
            })
        
        return {
            "wordbooks": wordbooks,
            "total_count": total_count,
            "page": page,
            "page_size": page_size
        }
    
    async def get_wordbook_detail(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int
    ) -> Optional[Dict[str, Any]]:
        """獲取單字本詳細信息"""
        
        # 獲取單字本
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        wordbook = result.scalar_one_or_none()
        
        # 如果單字本不存在，返回 None
        if not wordbook:
            return None
        
        # 獲取單字本中的單字
        entries_query = select(WordBookEntry, Word).join(Word).filter(
            WordBookEntry.wordbook_id == wordbook_id
        ).order_by(desc(WordBookEntry.added_at))
        
        entries_result = await db.execute(entries_query)
        words = []
        
        for entry, word in entries_result:
            words.append({
                "id": entry.id,
                "word": word.word,
                "translation": word.translation,
                "example_sentence": word.example_sentence,
                "pronunciation": word.pronunciation,
                "synonyms": word.synonyms or [], # 添加同義詞數據
                "notes": entry.notes,
                "mastery_level": entry.mastery_level,
                "added_at": entry.added_at,
                "updated_at": entry.updated_at
            })
        
        return {
            "id": wordbook.id,
            "name": wordbook.name,
            "description": wordbook.description,
            "created_at": wordbook.created_at,
            "updated_at": wordbook.updated_at,
            "words": words,
            "word_count": len(words)
        }
    
    async def add_word_to_wordbook(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int,
        word: str,
        translation: str,
        notes: Optional[str] = None,
        mastery_level: int = 1,
        **word_data
    ) -> Optional[Dict[str, Any]]:
        """添加單字到單字本"""
        
        # 檢查單字本是否屬於該用戶
        wordbook_result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        wordbook = wordbook_result.scalar_one_or_none()
        
        if not wordbook:
            return None
        
        # 獲取或創建單字
        db_word = await word_crud.get_or_create_word(
            db=db,
            word=word,
            translation=translation,
            **word_data
        )
        
        # 檢查是否已存在
        existing_entry_result = await db.execute(
            select(WordBookEntry).filter(
                and_(
                    WordBookEntry.wordbook_id == wordbook_id,
                    WordBookEntry.word_id == db_word.id
                )
            )
        )
        existing_entry = existing_entry_result.scalar_one_or_none()
        
        if existing_entry:
            # 更新現有條目
            existing_entry.notes = notes
            existing_entry.mastery_level = mastery_level
            existing_entry.updated_at = datetime.utcnow()
            entry = existing_entry
        else:
            # 創建新條目
            entry = WordBookEntry(
                wordbook_id=wordbook_id,
                word_id=db_word.id,
                notes=notes,
                mastery_level=mastery_level
            )
            db.add(entry)
        
        # 更新單字本的 updated_at
        wordbook.updated_at = datetime.utcnow()
        
        await db.commit()
        await db.refresh(entry)
        
        return {
            "id": entry.id,
            "word": db_word.word,
            "translation": db_word.translation,
            "notes": entry.notes,
            "mastery_level": entry.mastery_level,
            "added_at": entry.added_at,
            "updated_at": entry.updated_at,
            "wordbook_id": wordbook_id
        }
    
    async def remove_word_from_wordbook(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int,
        entry_id: int
    ) -> bool:
        """從單字本移除單字"""
        
        # 檢查條目是否存在且屬於該用戶的單字本
        entry_result = await db.execute(
            select(WordBookEntry).join(WordBook).filter(
                and_(
                    WordBookEntry.id == entry_id,
                    WordBookEntry.wordbook_id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        entry = entry_result.scalar_one_or_none()
        
        if not entry:
            return False
        
        # 刪除條目
        await db.delete(entry)
        
        # 更新單字本的 updated_at
        wordbook_result = await db.execute(
            select(WordBook).filter(WordBook.id == wordbook_id)
        )
        wordbook = wordbook_result.scalar_one_or_none()
        if wordbook:
            wordbook.updated_at = datetime.utcnow()
        
        await db.commit()
        return True
    
    async def update_wordbook(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int,
        name: Optional[str] = None,
        description: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """更新單字本信息"""
        
        # 獲取單字本
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        wordbook = result.scalar_one_or_none()
        
        if not wordbook:
            return None
        
        # 檢查新名稱是否與其他單字本衝突
        if name and name != wordbook.name:
            existing_result = await db.execute(
                select(WordBook).filter(
                    and_(
                        WordBook.user_id == user_id,
                        WordBook.name == name,
                        WordBook.id != wordbook_id
                    )
                )
            )
            if existing_result.scalar_one_or_none():
                raise ValueError(f"單字本 '{name}' 已存在")
        
        # 更新字段
        if name is not None:
            wordbook.name = name
        if description is not None:
            wordbook.description = description
        
        wordbook.updated_at = datetime.utcnow()
        
        await db.commit()
        await db.refresh(wordbook)
        
        # 計算單字數量
        word_count_result = await db.execute(
            select(func.count(WordBookEntry.id)).filter(
                WordBookEntry.wordbook_id == wordbook.id
            )
        )
        word_count = word_count_result.scalar()
        
        return {
            "id": wordbook.id,
            "name": wordbook.name,
            "description": wordbook.description,
            "created_at": wordbook.created_at,
            "updated_at": wordbook.updated_at,
            "word_count": word_count
        }
    
    async def delete_wordbook(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int
    ) -> bool:
        """刪除單字本"""
        
        # 獲取單字本
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        wordbook = result.scalar_one_or_none()
        
        if not wordbook:
            return False
        
        # 刪除單字本（會自動刪除相關的 entries）
        await db.delete(wordbook)
        await db.commit()
        
        return True
    
    async def update_word_mastery(
        self,
        db: AsyncSession,
        user_id: int,
        wordbook_id: int,
        entry_id: int,
        mastery_level: int
    ) -> Optional[Dict[str, Any]]:
        """更新單字掌握程度"""
        
        # 檢查條目是否存在且屬於該用戶的單字本
        entry_result = await db.execute(
            select(WordBookEntry, Word).join(Word).join(WordBook).filter(
                and_(
                    WordBookEntry.id == entry_id,
                    WordBookEntry.wordbook_id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        result = entry_result.first()
        
        if not result:
            return None
        
        entry, word = result
        
        # 更新掌握程度
        entry.mastery_level = mastery_level
        entry.updated_at = datetime.utcnow()
        
        await db.commit()
        await db.refresh(entry)
        
        return {
            "id": entry.id,
            "word": word.word,
            "translation": word.translation,
            "mastery_level": entry.mastery_level,
            "updated_at": entry.updated_at
        }

wordbooks_service = WordBooksService()
