from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import OCRResponse
from services.ocr_utils import extract_text_from_image

router = APIRouter()

@router.post("/ocr", response_model=OCRResponse)
async def extract_words_from_uploaded_image(file: UploadFile = File(...)):
    """上傳圖片並提取英文單字"""
    # 檢查文件類型
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="請上傳圖片文件")
    
    try:
        # 讀取圖片字節
        img_bytes = await file.read()
        
        # 提取單字
        words = extract_text_from_image(img_bytes)
        
        return OCRResponse(
            words=words,
            image_processed=True
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"處理圖片時發生錯誤: {str(e)}")

