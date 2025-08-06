from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# 路由導入
from routes import chat, ocr, auth_route, wordhistory, wordbooks, words
from api import translation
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
app.include_router(translation.router, prefix="/api")

@app.get("/")
async def root():
    return {
        "message": "智能單字助手 API v2.0",
        "features": ["AI 翻譯解析", "單字本管理", "學習追蹤", "統計分析"],
        "database": "MySQL",
        "status": "運行中"
    }

@app.get("/test-groq")
async def test_groq():
    """測試 groq AI 功能的簡單端點"""
    from services.llm_client import generate_response
    try:
        test_prompt = "請用繁體中文回答：什麼是 AI？（簡短回答即可）"
        response = generate_response(test_prompt)
        return {
            "status": "success",
            "provider": "groq",
            "prompt": test_prompt,
            "response": response
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

