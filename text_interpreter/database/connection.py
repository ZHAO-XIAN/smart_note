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
    "mysql+pymysql://user:user123@localhost:3306/text_interpreter_db"
)

# 異步連接 URL (用於 FastAPI 異步操作)
ASYNC_DATABASE_URL = os.getenv(
    "ASYNC_DATABASE_URL",
    "mysql+aiomysql://user:user123@localhost:3306/text_interpreter_db"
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
