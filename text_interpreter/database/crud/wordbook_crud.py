# text_interpreter/database/crud/wordbook_crud.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_
from ..models import WordBook, WordBookEntry, Word
from typing import Optional, List, Dict, Any

class WordBookCRUD:
    
    async def get_wordbook_by_id(
        self, 
        db: AsyncSession, 
        user_id: int, 
        wordbook_id: int
    ) -> Optional[WordBook]:
        """根據 ID 獲取用戶的單字本"""
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.id == wordbook_id,
                    WordBook.user_id == user_id
                )
            )
        )
        return result.scalar_one_or_none()
    
    async def get_wordbook_by_name(
        self, 
        db: AsyncSession, 
        user_id: int, 
        name: str
    ) -> Optional[WordBook]:
        """根據名稱獲取用戶的單字本"""
        result = await db.execute(
            select(WordBook).filter(
                and_(
                    WordBook.user_id == user_id,
                    WordBook.name == name
                )
            )
        )
        return result.scalar_one_or_none()
    
    async def create_wordbook(
        self, 
        db: AsyncSession, 
        user_id: int, 
        name: str, 
        description: Optional[str] = None
    ) -> WordBook:
        """創建新單字本"""
        wordbook = WordBook(
            user_id=user_id,
            name=name,
            description=description
        )
        db.add(wordbook)
        await db.commit()
        await db.refresh(wordbook)
        return wordbook
    
    async def update_wordbook(
        self, 
        db: AsyncSession, 
        wordbook: WordBook
    ) -> WordBook:
        """更新單字本"""
        await db.commit()
        await db.refresh(wordbook)
        return wordbook
    
    async def delete_wordbook(
        self, 
        db: AsyncSession, 
        wordbook: WordBook
    ) -> None:
        """刪除單字本"""
        await db.delete(wordbook)
        await db.commit()
    
    async def get_wordbook_entries(
        self,
        db: AsyncSession,
        wordbook_id: int,
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """獲取單字本條目"""
        
        # 計算總數
        count_result = await db.execute(
            select(func.count(WordBookEntry.id)).filter(
                WordBookEntry.wordbook_id == wordbook_id
            )
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        query = select(WordBookEntry, Word).join(Word).filter(
            WordBookEntry.wordbook_id == wordbook_id
        )
        query = query.order_by(desc(WordBookEntry.added_at))
        query = query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(query)
        entries = []
        
        for entry, word in result:
            entries.append({
                "id": entry.id,
                "word": word.word,
                "translation": word.translation,
                "example_sentence": word.example_sentence,
                "pronunciation": word.pronunciation,
                "notes": entry.notes,
                "mastery_level": entry.mastery_level,
                "added_at": entry.added_at,
                "updated_at": entry.updated_at
            })
        
        return {
            "entries": entries,
            "total_count": total_count,
            "page": page,
            "page_size": page_size
        }
    
    async def add_word_to_wordbook(
        self,
        db: AsyncSession,
        wordbook_id: int,
        word_id: int,
        notes: Optional[str] = None,
        mastery_level: int = 1
    ) -> WordBookEntry:
        """添加單字到單字本"""
        entry = WordBookEntry(
            wordbook_id=wordbook_id,
            word_id=word_id,
            notes=notes,
            mastery_level=mastery_level
        )
        db.add(entry)
        await db.commit()
        await db.refresh(entry)
        return entry
    
    async def get_wordbook_entry(
        self,
        db: AsyncSession,
        wordbook_id: int,
        word_id: int
    ) -> Optional[WordBookEntry]:
        """獲取單字本中的特定條目"""
        result = await db.execute(
            select(WordBookEntry).filter(
                and_(
                    WordBookEntry.wordbook_id == wordbook_id,
                    WordBookEntry.word_id == word_id
                )
            )
        )
        return result.scalar_one_or_none()
    
    async def update_entry_mastery(
        self,
        db: AsyncSession,
        entry: WordBookEntry,
        mastery_level: int
    ) -> WordBookEntry:
        """更新條目掌握程度"""
        entry.mastery_level = mastery_level
        await db.commit()
        await db.refresh(entry)
        return entry
    
    async def remove_word_from_wordbook(
        self,
        db: AsyncSession,
        entry: WordBookEntry
    ) -> None:
        """從單字本移除單字"""
        await db.delete(entry)
        await db.commit()

wordbook_crud = WordBookCRUD()
