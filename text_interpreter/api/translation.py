from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging
from services.llm_client import generate_response

router = APIRouter()
logger = logging.getLogger(__name__)

class TranslationRequest(BaseModel):
    text: str
    messageType: str = "text"
    imageUrl: Optional[str] = None

class TranslationResponse(BaseModel):
    success: bool
    translation: str
    partOfSpeech: Optional[str] = None
    example: Optional[str] = None
    ocrText: Optional[str] = None
    error: Optional[str] = None

@router.post("/translate", response_model=TranslationResponse)
async def translate_text(request: TranslationRequest):
    """
    翻譯文字或處理圖片中的文字
    """
    try:
        if request.messageType == "image":
            # 如果是圖片，這裡應該添加 OCR 處理邏輯
            # 目前先返回示例回應
            return TranslationResponse(
                success=True,
                translation="這是圖片翻譯功能（需要實作OCR）",
                ocrText="無法識別圖片中的文字",
                error=None
            )
        
        # 文字翻譯
        if not request.text or request.text.strip() == "":
            raise HTTPException(status_code=400, detail="文字內容不能為空")
        
        # 使用 AI 進行翻譯和解釋
        prompt = f"""
請幫我翻譯以下文字，並提供詳細資訊：

文字：{request.text}

請以以下格式回應：
翻譯：[翻譯結果]
詞性：[詞性說明，如名詞、動詞等]
例句：[使用該詞的例句]

如果是句子，請提供整句翻譯和文法解釋。
請用繁體中文回應。
"""
        
        # 呼叫 AI 服務
        ai_response = generate_response(prompt)
        
        # 解析 AI 回應
        lines = ai_response.strip().split('\n')
        translation = ""
        part_of_speech = ""
        example = ""
        
        for line in lines:
            if line.startswith("翻譯："):
                translation = line.replace("翻譯：", "").strip()
            elif line.startswith("詞性："):
                part_of_speech = line.replace("詞性：", "").strip()
            elif line.startswith("例句："):
                example = line.replace("例句：", "").strip()
        
        # 如果沒有正確解析，使用完整回應作為翻譯
        if not translation:
            translation = ai_response
        
        return TranslationResponse(
            success=True,
            translation=translation,
            partOfSpeech=part_of_speech if part_of_speech else None,
            example=example if example else None,
            error=None
        )
        
    except Exception as e:
        logger.error(f"翻譯錯誤: {str(e)}")
        return TranslationResponse(
            success=False,
            translation="",
            error=f"翻譯失敗：{str(e)}"
        )

@router.get("/daily-words")
async def get_daily_words():
    """
    獲取每日推薦單字
    """
    try:
        prompt = """
請提供5個適合英文學習者的日常單字，包含以下資訊：
- 單字
- 中文翻譯
- 詞性
- 例句（英文和中文）

請用繁體中文回應，格式整齊。
"""
        
        ai_response = generate_response(prompt)
        
        return {
            "success": True,
            "words": ai_response
        }
        
    except Exception as e:
        logger.error(f"獲取每日單字錯誤: {str(e)}")
        return {
            "success": False,
            "error": f"獲取每日單字失敗：{str(e)}"
        }
