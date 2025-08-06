# 🗄️ **MySQL 資料庫遷移指南**

## 📋 **概述**
本文件說明如何將現有的 JSON 檔案存儲系統遷移到 MySQL 資料庫，包含所有需要新增、修改的檔案和配置。

---

## 🔧 **1. 環境準備和依賴**

### **1.1 新增 Python 依賴包**
```bash
# 在 requirements.txt 中新增以下依賴
pip install pymysql
pip install sqlalchemy
pip install alembic
pip install aiomysql  # 用於異步 MySQL 連接
```

### **1.2 MySQL 資料庫準備**
```sql
-- 創建資料庫
CREATE DATABASE text_interpreter_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 創建用戶（可選）
CREATE USER 'text_interpreter'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON text_interpreter_db.* TO 'text_interpreter'@'localhost';
FLUSH PRIVILEGES;
```

---

## 📁 **2. 需要新增的檔案**

### **2.1 資料庫連接配置**
**檔案**: `database/connection.py` (已存在，需修改)
```python
# text_interpreter/database/connection.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
import os
from dotenv import load_dotenv

load_dotenv()

# MySQL 連接配置
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "mysql+pymysql://text_interpreter:secure_password@localhost:3306/text_interpreter_db"
)

# 異步連接 URL (用於 FastAPI 異步操作)
ASYNC_DATABASE_URL = os.getenv(
    "ASYNC_DATABASE_URL",
    "mysql+aiomysql://text_interpreter:secure_password@localhost:3306/text_interpreter_db"
)

# 同步引擎 (用於 Alembic 遷移)
sync_engine = create_engine(
    DATABASE_URL,
    echo=True,  # 開發階段顯示 SQL 語句
    pool_pre_ping=True,  # 連接池預檢
    pool_recycle=3600,   # 連接回收時間
)

# 異步引擎 (用於 FastAPI)
async_engine = create_async_engine(
    ASYNC_DATABASE_URL,
    echo=True,
    pool_pre_ping=True,
    pool_recycle=3600,
)

# Session 配置
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=sync_engine)
AsyncSessionLocal = sessionmaker(
    async_engine, class_=AsyncSession, expire_on_commit=False
)

# Base 模型
Base = declarative_base()

# 依賴注入函數
async def get_async_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

def get_sync_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 初始化資料庫
async def init_db():
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
```

### **2.2 資料庫模型增強**
**檔案**: `database/models.py` (已存在，需完善)
```python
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
```

### **2.3 資料庫 CRUD 操作**
**檔案**: `database/crud/user_crud.py` (新增)
```python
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
```

**檔案**: `database/crud/word_crud.py` (新增)
```python
# text_interpreter/database/crud/word_crud.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from ..models import Word, UserWord, FavoriteWord
from typing import Optional, List, Dict, Any

class WordCRUD:
    
    async def get_or_create_word(self, db: AsyncSession, word: str, **kwargs) -> Word:
        """獲取或創建單字"""
        result = await db.execute(select(Word).filter(func.lower(Word.word) == word.lower()))
        db_word = result.scalar_one_or_none()
        
        if not db_word:
            db_word = Word(word=word, **kwargs)
            db.add(db_word)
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
            user_word.last_queried_at = func.now()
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
        query = select(UserWord, Word).join(Word).filter(UserWord.user_id == user_id)
        
        if word_filter:
            query = query.filter(Word.word.ilike(f"%{word_filter}%"))
        
        # 計算總數
        count_result = await db.execute(
            select(func.count()).select_from(query.subquery())
        )
        total_count = count_result.scalar()
        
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
                "query_count": user_word.query_count,
                "last_queried_at": user_word.last_queried_at,
                "is_favorited": is_favorited,
                "parsing_confidence": user_word.parsing_confidence,
                "model_used": user_word.model_used
            })
        
        return {
            "records": records,
            "total_count": total_count,
            "page": page,
            "page_size": page_size
        }

word_crud = WordCRUD()
```

### **2.4 Alembic 遷移配置**
**檔案**: `alembic.ini` (新增)
```ini
# alembic.ini
[alembic]
script_location = migrations
prepend_sys_path = .
version_path_separator = os
sqlalchemy.url = mysql+pymysql://text_interpreter:secure_password@localhost:3306/text_interpreter_db

[post_write_hooks]

[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARN
handlers = console
qualname =

[logger_sqlalchemy]
level = WARN
handlers =
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers =
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
```

**檔案**: `migrations/env.py` (新增)
```python
# migrations/env.py
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
import os
import sys

# 添加項目根目錄到 Python 路徑
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from database.connection import Base, DATABASE_URL
from database.models import *  # 導入所有模型

config = context.config
config.set_main_option('sqlalchemy.url', DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

---

## 🔄 **3. 需要修改的現有檔案**

### **3.1 主應用程式**
**檔案**: `main.py`
```python
# text_interpreter/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# 路由導入
from routes import chat, ocr, auth_route, wordhistory, wordbooks, words
from database.connection import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 啟動時初始化資料庫
    await init_db()
    print("📊 資料庫初始化完成")
    yield
    # 關閉時的清理工作
    print("🔚 應用程式關閉")

app = FastAPI(
    title="智能單字助手 API",
    description="支援多種 AI 模型的單字翻譯和學習管理系統",
    version="2.0.0",
    lifespan=lifespan
)

# CORS 中間件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 註冊路由
app.include_router(auth_route.router)
app.include_router(chat.router)
app.include_router(ocr.router)
app.include_router(wordhistory.router)
app.include_router(wordbooks.router)
app.include_router(words.router)

@app.get("/")
async def root():
    return {
        "message": "智能單字助手 API v2.0",
        "features": ["AI 翻譯解析", "單字本管理", "學習追蹤", "統計分析"],
        "database": "MySQL",
        "status": "運行中"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### **3.2 用戶認證服務**
**檔案**: `services/user_service.py` (新增)
```python
# text_interpreter/services/user_service.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
from typing import Optional

from database.connection import get_async_db
from database.crud.user_crud import user_crud
from database.models import User

# 配置
SECRET_KEY = "your-secret-key-here"  # 在生產環境中使用環境變數
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

class UserService:
    
    def get_password_hash(self, password: str) -> str:
        return pwd_context.hash(password)
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)
    
    def create_access_token(self, data: dict, expires_delta: Optional[timedelta] = None):
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=15)
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return encoded_jwt
    
    async def authenticate_user(self, db: AsyncSession, username: str, password: str) -> Optional[User]:
        user = await user_crud.get_user_by_username(db, username)
        if not user:
            return None
        if not self.verify_password(password, user.hashed_password):
            return None
        return user
    
    async def get_current_user(
        self, 
        credentials: HTTPAuthorizationCredentials = Depends(security),
        db: AsyncSession = Depends(get_async_db)
    ) -> User:
        credentials_exception = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
        try:
            payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
            username: str = payload.get("sub")
            if username is None:
                raise credentials_exception
        except JWTError:
            raise credentials_exception
        
        user = await user_crud.get_user_by_username(db, username=username)
        if user is None:
            raise credentials_exception
        return user

user_service = UserService()

# 依賴注入函數
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_async_db)
) -> User:
    return await user_service.get_current_user(credentials, db)
```

### **3.3 更新認證路由**
**檔案**: `routes/auth_route.py`
```python
# text_interpreter/routes/auth_route.py
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

from database.connection import get_async_db
from database.crud.user_crud import user_crud
from services.user_service import user_service, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
from models.schemas import UserCreate, UserLogin, Token, User as UserResponse

router = APIRouter(prefix="/api")

@router.post("/register", response_model=dict)
async def register_user(
    user: UserCreate,
    db: AsyncSession = Depends(get_async_db)
):
    """註冊新用戶"""
    # 檢查用戶名是否存在
    existing_user = await user_crud.get_user_by_username(db, user.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用戶名已存在"
        )
    
    # 檢查 email 是否存在
    existing_email = await user_crud.get_user_by_email(db, user.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="電子郵件已被使用"
        )
    
    # 創建新用戶
    hashed_password = user_service.get_password_hash(user.password)
    db_user = await user_crud.create_user(
        db=db,
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    
    return {
        "message": "用戶註冊成功",
        "username": db_user.username,
        "email": db_user.email
    }

@router.post("/login", response_model=Token)
async def login_user(
    user: UserLogin,
    db: AsyncSession = Depends(get_async_db)
):
    """用戶登入"""
    authenticated_user = await user_service.authenticate_user(db, user.username, user.password)
    if not authenticated_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用戶名或密碼錯誤",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = user_service.create_access_token(
        data={"sub": authenticated_user.username}, 
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user = Depends(get_current_user)):
    """獲取當前用戶資訊"""
    return UserResponse(
        username=current_user.username,
        email=current_user.email,
        created_at=current_user.created_at
    )
```

### **3.4 更新單字查詢記錄服務**
**檔案**: `services/wordhistory_service.py` (新增，替代 wordhistory_utils.py)
```python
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

wordhistory_service = WordHistoryService()
```

### **3.5 更新單字本管理服務**
**檔案**: `services/wordbooks_service.py` (新增，替代 wordbooks_utils.py)
```python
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
        existing_wordbook = result.scalar_one_or_none()
        
        if existing_wordbook:
            raise ValueError(f"單字本 '{name}' 已存在")
        
        # 創建新單字本
        wordbook = WordBook(
            user_id=user_id,
            name=name,
            description=description
        )
        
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
        
        # 計算總數
        count_result = await db.execute(
            select(func.count(WordBook.id)).filter(WordBook.user_id == user_id)
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        query = select(WordBook).filter(WordBook.user_id == user_id)
        query = query.order_by(desc(WordBook.updated_at))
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

wordbooks_service = WordBooksService()
```

### **3.6 更新 Chat 路由使用新服務**
**檔案**: `routes/chat.py` (修改現有檔案)

**完成狀況**: ✅ **已完成**

首先備份舊檔案：
```bash
# 創建備份資料夾並備份舊的 utils 檔案
mkdir -p json_legacy_backup
cp services/wordhistory_utils.py json_legacy_backup/
cp services/wordbooks_utils.py json_legacy_backup/
cp services/words_utils.py json_legacy_backup/
cp services/user_utils.py json_legacy_backup/
cp routes/chat.py json_legacy_backup/chat_old.py
```

更新 `routes/chat.py`：
```python
# 更新導入部分，使用新的 MySQL 服務
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from services.llm_client import generate_response
from services.wordhistory_service import wordhistory_service
from services.user_service import get_current_user
from services.text_parsing import extract_structured_info
from database.connection import get_async_db
from database.models import User
from config import ModelConfig

# 修改相關路由函數使用新的異步服務
@router.post("", response_model=ChatResponse)
async def generate_word_info(
    request: WordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """解析文本中的單字"""
    results = []
    for word in request.words:
        prompt = (
            f"請針對英文單字「{word}」提供以下資訊：\n"
            f"1. 中文翻譯\n"
            f"2. 一個例句（簡單易懂）\n"
            f"3. 3個同義詞（如有）\n"
            f"請用繁體中文回答。"
        )
        try:
            reply_text = generate_response(prompt)
            
            # 🔧 使用新的結構化解析引擎
            structured_info = extract_structured_info(reply_text)
            
            # 使用新的 MySQL wordhistory_service 記錄查詢歷史
            try:
                await wordhistory_service.add_word_query_record(
                    db=db,
                    user_id=current_user.id,
                    word=word,
                    structured_data=structured_info,
                    model_used=ModelConfig.PROVIDER
                )
            except Exception as history_error:
                # 記錄錯誤但不影響主要功能
                print(f"記錄查詢歷史失敗: {history_error}")
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"{word} 失敗: {str(e)}")
        results.append(WordResponse(word=word, response=reply_text))
    
    return ChatResponse(response=results)
```

**主要變更：**
1. ✅ 更新導入：使用 `wordhistory_service` 取代 `wordhistory_utils`
2. ✅ 更新用戶依賴：使用 `User` 模型取代字典
3. ✅ 增加數據庫會話：添加 `AsyncSession` 依賴注入
4. ✅ 更新記錄查詢：使用異步的 `add_word_query_record` 方法
5. ✅ 簡化錯誤處理：移除複雜的降級邏輯

**驗證測試：**
```bash
# 運行驗證測試
python tests/test_chat_service.py
```

**備份檔案位置：**
- `json_legacy_backup/chat_old.py` - 舊版本 chat.py
- `json_legacy_backup/wordhistory_utils.py` - 舊版本工具檔案
- `json_legacy_backup/wordbooks_utils.py` - 舊版本工具檔案  
- `json_legacy_backup/words_utils.py` - 舊版本工具檔案
- `json_legacy_backup/user_utils.py` - 舊版本工具檔案

### **3.7 創建 Words 通用服務**
**檔案**: `services/words_service.py` (新增)
```python
# text_interpreter/services/words_service.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, or_
from typing import Dict, List, Optional, Any

from database.models import Word, UserWord, FavoriteWord
from database.crud.word_crud import word_crud

class WordsService:
    
    async def search_words(
        self,
        db: AsyncSession,
        query: str,
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """搜索單字"""
        
        # 構建搜索查詢
        search_query = select(Word).filter(
            or_(
                Word.word.ilike(f"%{query}%"),
                Word.translation.ilike(f"%{query}%")
            )
        )
        
        # 計算總數
        count_result = await db.execute(
            select(func.count()).select_from(search_query.subquery())
        )
        total_count = count_result.scalar()
        
        # 分頁查詢
        search_query = search_query.order_by(Word.word)
        search_query = search_query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(search_query)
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
    
    async def get_word_detail(
        self,
        db: AsyncSession,
        word_id: int
    ) -> Optional[Dict[str, Any]]:
        """獲取單字詳細信息"""
        
        result = await db.execute(select(Word).filter(Word.id == word_id))
        word = result.scalar_one_or_none()
        
        if not word:
            return None
        
        return {
            "id": word.id,
            "word": word.word,
            "translation": word.translation,
            "definition": word.definition,
            "example_sentence": word.example_sentence,
            "pronunciation": word.pronunciation,
            "synonyms": word.synonyms,
            "parsing_data": word.parsing_data,
            "created_at": word.created_at,
            "updated_at": word.updated_at
        }
    
    async def get_popular_words(
        self,
        db: AsyncSession,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """獲取熱門單字"""
        
        query = select(
            Word,
            func.count(UserWord.id).label('query_count')
        ).join(UserWord).group_by(Word.id).order_by(
            desc('query_count')
        ).limit(limit)
        
        result = await db.execute(query)
        popular_words = []
        
        for word, query_count in result:
            popular_words.append({
                "id": word.id,
                "word": word.word,
                "translation": word.translation,
                "query_count": query_count,
                "pronunciation": word.pronunciation
            })
        
        return popular_words

words_service = WordsService()
```

### **3.8 更新 Words 通用服務**
**檔案**: `services/words_service.py` (新增，替代 words_utils.py)
```python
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
        
        # 計算總數和分頁
        count_result = await db.execute(
            select(func.count()).select_from(base_query.subquery())
        )
        total_count = count_result.scalar()
        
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
        
        return {
            "total_words": total_words,
            "total_queries": total_queries,
            "favorites_count": favorites_count,
            "weekly_new_words": weekly_new_words,
            "avg_queries_per_word": round(total_queries / total_words, 2) if total_words > 0 else 0
        }

words_service = WordsService()
```

**更新檔案**: `routes/words.py` (完全重寫使用新服務)
```python
# text_interpreter/routes/words.py
from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, List
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from database.connection import get_async_db
from services.words_service import words_service
from services.user_service import get_current_user
from database.models import User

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
        raise HTTPException(status_code=500, detail=str(e))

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
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/popular", response_model=List[dict])
async def get_popular_words_endpoint(
    limit: int = Query(20, ge=1, le=100, description="返回數量限制"),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取熱門單字"""
    try:
        return await words_service.get_popular_words(db=db, limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats/learning")
async def get_learning_stats_endpoint(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
    """獲取學習統計"""
    try:
        stats = await words_service.get_word_learning_stats(
            db=db, user_id=current_user.id
        )
        return {
            "user_id": current_user.id,
            "username": current_user.username,
            "learning_stats": stats,
            "generated_at": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

---

## 📊 **4. 資料遷移腳本**

### **4.1 JSON 到 MySQL 遷移腳本**
**檔案**: `scripts/migrate_json_to_mysql.py` (新增)
```python
# scripts/migrate_json_to_mysql.py
import json
import asyncio
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from database.connection import async_engine, AsyncSessionLocal
from database.models import User, Word, UserWord, FavoriteWord
from services.user_service import user_service
import os

async def migrate_users():
    """遷移用戶數據"""
    print("🔄 開始遷移用戶數據...")
    
    if not os.path.exists("users.json"):
        print("❌ users.json 檔案不存在")
        return
    
    with open("users.json", "r", encoding="utf-8") as f:
        users_data = json.load(f)
    
    async with AsyncSessionLocal() as db:
        for username, user_info in users_data.items():
            # 檢查用戶是否已存在
            existing_user = await db.execute(
                select(User).filter(User.username == username)
            )
            if existing_user.scalar_one_or_none():
                print(f"⚠️  用戶 {username} 已存在，跳過")
                continue
            
            # 創建用戶
            new_user = User(
                username=username,
                email=user_info["email"],
                hashed_password=user_info["hashed_password"],
                created_at=datetime.fromisoformat(user_info["created_at"].replace("Z", "+00:00"))
            )
            db.add(new_user)
            print(f"✅ 遷移用戶: {username}")
        
        await db.commit()
        print("✅ 用戶數據遷移完成")

async def migrate_word_history():
    """遷移單字查詢記錄"""
    print("🔄 開始遷移單字查詢記錄...")
    
    if not os.path.exists("wordhistory.json"):
        print("❌ wordhistory.json 檔案不存在")
        return
    
    with open("wordhistory.json", "r", encoding="utf-8") as f:
        history_data = json.load(f)
    
    async with AsyncSessionLocal() as db:
        user_map = {}  # username -> user_id 映射
        
        # 建立用戶映射
        users_result = await db.execute(select(User))
        for user in users_result.scalars():
            user_map[user.username] = user.id
        
        for record in history_data["records"]:
            user_id = user_map.get(record["user_id"])
            if not user_id:
                print(f"⚠️  找不到用戶: {record['user_id']}")
                continue
            
            # 獲取或創建單字
            word_result = await db.execute(
                select(Word).filter(Word.word == record["word"])
            )
            word = word_result.scalar_one_or_none()
            
            if not word:
                # 提取結構化數據
                structured_data = record.get("structured_data", {})
                word = Word(
                    word=record["word"],
                    translation=record["translation"],
                    example_sentence=structured_data.get("example_sentence"),
                    synonyms=structured_data.get("synonyms"),
                    pronunciation=structured_data.get("pronunciation"),
                    parsing_data=structured_data
                )
                db.add(word)
                await db.flush()  # 獲取 ID
            
            # 創建或更新用戶-單字關聯
            user_word_result = await db.execute(
                select(UserWord).filter(
                    UserWord.user_id == user_id,
                    UserWord.word_id == word.id
                )
            )
            user_word = user_word_result.scalar_one_or_none()
            
            query_time = datetime.fromisoformat(record["query_time"])
            
            if user_word:
                user_word.query_count += 1
                user_word.last_queried_at = query_time
            else:
                user_word = UserWord(
                    user_id=user_id,
                    word_id=word.id,
                    query_count=1,
                    last_queried_at=query_time,
                    created_at=query_time,
                    parsing_confidence=record.get("structured_data", {}).get("parsing_confidence"),
                    model_used=record.get("model_used", "unknown")
                )
                db.add(user_word)
            
            print(f"✅ 遷移記錄: {record['word']} for {record['user_id']}")
        
        await db.commit()
        print("✅ 單字查詢記錄遷移完成")

async def migrate_favorites():
    """遷移收藏數據"""
    print("🔄 開始遷移收藏數據...")
    
    if not os.path.exists("favorites.json"):
        print("❌ favorites.json 檔案不存在")
        return
    
    with open("favorites.json", "r", encoding="utf-8") as f:
        favorites_data = json.load(f)
    
    async with AsyncSessionLocal() as db:
        user_map = {}
        users_result = await db.execute(select(User))
        for user in users_result.scalars():
            user_map[user.username] = user.id
        
        for favorite in favorites_data["favorites"]:
            user_id = user_map.get(favorite["user_id"])
            if not user_id:
                continue
            
            # 獲取單字 ID
            word_result = await db.execute(
                select(Word).filter(Word.word == favorite["word"])
            )
            word = word_result.scalar_one_or_none()
            
            if not word:
                # 創建單字
                word = Word(
                    word=favorite["word"],
                    translation=favorite["translation"]
                )
                db.add(word)
                await db.flush()
            
            # 創建收藏記錄
            favorite_record = FavoriteWord(
                user_id=user_id,
                word_id=word.id,
                ex_sentence=favorite.get("ex_sentence"),
                similar_words=favorite.get("similar_words", []),
                created_at=datetime.fromisoformat(favorite["favorited_at"])
            )
            db.add(favorite_record)
            print(f"✅ 遷移收藏: {favorite['word']} for {favorite['user_id']}")
        
        await db.commit()
        print("✅ 收藏數據遷移完成")

async def main():
    """主遷移函數"""
    print("🚀 開始 JSON 到 MySQL 數據遷移")
    
    # 依序遷移
    await migrate_users()
    await migrate_word_history()
    await migrate_favorites()
    
    print("🎉 所有數據遷移完成！")

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 🔧 **5. 環境配置**

### **5.1 環境變數設定**
**檔案**: `.env` (新增)
```bash
# .env
# 資料庫配置
DATABASE_URL=mysql+pymysql://text_interpreter:secure_password@localhost:3306/text_interpreter_db
ASYNC_DATABASE_URL=mysql+aiomysql://text_interpreter:secure_password@localhost:3306/text_interpreter_db

# JWT 配置
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# MySQL 配置
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=text_interpreter
MYSQL_PASSWORD=secure_password
MYSQL_DATABASE=text_interpreter_db
```

### **5.2 更新的依賴列表**
**檔案**: `requirements.txt`
```txt
# 現有依賴
fastapi>=0.104.1
uvicorn>=0.24.0
pydantic>=2.5.0
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
python-multipart>=0.0.6
python-dotenv>=1.0.0

# 新增 MySQL 資料庫依賴
sqlalchemy>=2.0.0
alembic>=1.13.0
pymysql>=1.1.0
aiomysql>=0.2.0
cryptography>=41.0.0

# 開發工具
pytest>=7.4.0
pytest-asyncio>=0.21.0
```

---

## 🚀 **6. 部署和啟動步驟**

### **6.1 初始化步驟**
```bash
# 1. 安裝依賴
pip install -r requirements.txt

# 2. 設置環境變數
cp .env.example .env
# 編輯 .env 文件，設置正確的資料庫連接

# 3. 初始化 Alembic
alembic init migrations

# 4. 創建初始遷移
alembic revision --autogenerate -m "Initial migration"

# 5. 執行遷移
alembic upgrade head

# 6. 遷移 JSON 數據（可選）
python scripts/migrate_json_to_mysql.py

# 7. 啟動應用
uvicorn main:app --reload
```

### **6.2 驗證遷移**
```bash
# 檢查資料庫表
mysql -u text_interpreter -p text_interpreter_db
> SHOW TABLES;
> DESCRIBE users;
> DESCRIBE words;

# 測試 API
curl -X GET "http://localhost:8000/"
curl -X POST "http://localhost:8000/api/register" \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "email": "test@example.com", "password": "testpass"}'
```

---

## 📝 **7. 注意事項和最佳實踐**

### **7.1 性能優化**
- 使用適當的資料庫索引
- 實施連接池管理
- 對頻繁查詢的欄位建立索引
- 使用分頁查詢避免大量數據傳輸

### **7.2 安全性**
- 使用環境變數存儲敏感信息
- 定期更新依賴包
- 實施適當的權限控制
- 使用 HTTPS 在生產環境中

### **7.3 備份策略**
```bash
# 定期備份
mysqldump -u text_interpreter -p text_interpreter_db > backup_$(date +%Y%m%d).sql

# 恢復備份
mysql -u text_interpreter -p text_interpreter_db < backup_20250717.sql
```

### **7.4 監控和日誌**
- 啟用 MySQL 慢查詢日誌
- 監控資料庫連接數
- 設置適當的日誌等級
- 實施健康檢查端點

---

## 🎯 **8. 後續開發建議**

1. **緩存層**: 實施 Redis 緩存提升性能
2. **全文搜索**: 整合 Elasticsearch 進行高級搜索
3. **分析統計**: 建立更詳細的學習分析功能
4. **批量操作**: 實施批量數據處理 API
5. **API 版本管理**: 實施 API 版本控制策略

這個遷移指南提供了完整的從 JSON 到 MySQL 的遷移路徑，確保現有功能的向後相容性，同時為未來的擴展奠定了堅實的基礎。
