from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from services.llm_client import generate_response
from services.wordhistory_service import wordhistory_service
from services.user_service import get_current_user
from services.text_parsing import extract_structured_info
from database.connection import get_async_db
from database.models import User
from config import ModelConfig
from models.schemas import (
    WordRequest, WordResponse, ChatResponse,
    ModelSwitchRequest, ModelConfigResponse
)
import google.generativeai as genai
import re

router = APIRouter(prefix="/chat")

@router.get("/model_config", response_model=ModelConfigResponse)
async def get_model_config():
    if ModelConfig.PROVIDER == "gemini":
        current_model = ModelConfig.GEMINI_CHAT_MODEL
    elif ModelConfig.PROVIDER == "openai":
        current_model = ModelConfig.OPENAI_CHAT_MODEL
    elif ModelConfig.PROVIDER == "claude":
        current_model = ModelConfig.CLAUDE_CHAT_MODEL
    elif ModelConfig.PROVIDER == "groq":
        current_model = ModelConfig.GROQ_CHAT_MODEL
    
    return ModelConfigResponse(
        current_provider=ModelConfig.PROVIDER,
        chat_model=current_model,
        available_providers=["gemini", "openai", "claude", "groq"]
    )

@router.post("/switch_model")
async def switch_model(request: ModelSwitchRequest):
    from services.llm_client import init_model, model as global_model

    if request.provider not in ["gemini", "openai", "claude", "groq"]:
        raise HTTPException(status_code=400, detail="不支援的模型提供商")
    
    ModelConfig.PROVIDER = request.provider
    if request.api_key:
        setattr(ModelConfig, f"{request.provider.upper()}_API_KEY", request.api_key)

    try:
        if ModelConfig.PROVIDER == "gemini":
            genai.configure(api_key=ModelConfig.GEMINI_API_KEY)
        else:
            global_model = init_model()
        return {"message": "模型切換成功", "provider": ModelConfig.PROVIDER}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("", response_model=ChatResponse)
async def generate_word_info(
    request: WordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_db)
):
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
        
        # 創建包含結構化數據的回應
        word_response = WordResponse(
            word=word, 
            response=reply_text,
            translation=structured_info.get("translation"),
            example_sentence=structured_info.get("example_sentence"),
            synonyms=structured_info.get("synonyms", []),
            pronunciation=structured_info.get("pronunciation")
        )
        results.append(word_response)
    
    return ChatResponse(response=results)

def extract_translation_from_response(response_text: str) -> str:
    """從 AI 回應中提取中文翻譯"""
    try:
        # 尋找「翻譯」、「意思」等關鍵字後的內容
        patterns = [
            r'翻譯[：:]\s*([^\n]+)',
            r'中文翻譯[：:]\s*([^\n]+)',
            r'意思[：:]\s*([^\n]+)',
            r'1\.\s*([^\n]+)',  # 第一項內容
        ]
        
        for pattern in patterns:
            match = re.search(pattern, response_text)
            if match:
                translation = match.group(1).strip()
                # 清理可能的標點符號
                translation = re.sub(r'^[：:、，。\s]*', '', translation)
                translation = re.sub(r'[，。\s]*$', '', translation)
                if translation and len(translation) < 50:  # 確保翻譯合理
                    return translation
        
        # 如果沒有找到特定格式，返回回應的前50個字符
        return response_text[:50].strip()
        
    except Exception:
        return "翻譯解析失敗"
