# text_interpreter/database/models.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, JSON, Index
from sqlalchemy.orm import relationship
from datetime import datetime
from .connection import Base

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    # 關聯
    wordbooks = relationship("WordBook", back_populates="owner", cascade="all, delete-orphan")
    user_words = relationship("UserWord", back_populates="user", cascade="all, delete-orphan")
    favorites = relationship("FavoriteWord", back_populates="user", cascade="all, delete-orphan")


class Word(Base):
    __tablename__ = 'words'

    id = Column(Integer, primary_key=True)
    word = Column(String(100), nullable=False, index=True)
    translation = Column(Text)
    definition = Column(Text)
    example_sentence = Column(Text)
    synonyms = Column(JSON)  # 存儲同義詞列表
    pronunciation = Column(String(200))
    parsing_data = Column(JSON)  # 存儲完整的解析數據
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 關聯
    user_words = relationship("UserWord", back_populates="word")
    wordbook_entries = relationship("WordBookEntry", back_populates="word")
    favorites = relationship("FavoriteWord", back_populates="word")

    # 索引
    __table_args__ = (
        Index('idx_word_lower', 'word'),
    )


class UserWord(Base):
    __tablename__ = 'user_words'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    word_id = Column(Integer, ForeignKey("words.id"), nullable=False)
    query_count = Column(Integer, default=1)
    last_queried_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # 新增：解析相關欄位
    parsing_confidence = Column(JSON)  # 存儲歷次查詢的信心度
    model_used = Column(String(50))    # 使用的 AI 模型
    parsing_methods = Column(JSON)     # 使用的解析方法

    # 關聯
    user = relationship("User", back_populates="user_words")
    word = relationship("Word", back_populates="user_words")

    # 唯一約束
    __table_args__ = (
        Index('idx_user_word', 'user_id', 'word_id', unique=True),
        Index('idx_user_last_queried', 'user_id', 'last_queried_at'),
    )


class WordBook(Base):
    __tablename__ = 'wordbooks'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 關聯
    owner = relationship("User", back_populates="wordbooks")
    entries = relationship("WordBookEntry", back_populates="wordbook", cascade="all, delete-orphan")


class WordBookEntry(Base):
    __tablename__ = 'wordbook_entries'

    id = Column(Integer, primary_key=True)
    wordbook_id = Column(Integer, ForeignKey("wordbooks.id"), nullable=False)
    word_id = Column(Integer, ForeignKey("words.id"), nullable=False)
    notes = Column(Text)
    mastery_level = Column(Integer, default=1)  # 1-5 掌握程度
    added_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 關聯
    wordbook = relationship("WordBook", back_populates="entries")
    word = relationship("Word", back_populates="wordbook_entries")

    # 唯一約束
    __table_args__ = (
        Index('idx_wordbook_word', 'wordbook_id', 'word_id', unique=True),
    )


class FavoriteWord(Base):
    __tablename__ = 'favorite_words'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    word_id = Column(Integer, ForeignKey("words.id"), nullable=False)
    ex_sentence = Column(Text)      # 用戶自定義例句
    similar_words = Column(JSON)    # 相關單字
    created_at = Column(DateTime, default=datetime.utcnow)

    # 關聯
    user = relationship("User", back_populates="favorites")
    word = relationship("Word", back_populates="favorites")

    # 唯一約束
    __table_args__ = (
        Index('idx_user_favorite', 'user_id', 'word_id', unique=True),
    )
