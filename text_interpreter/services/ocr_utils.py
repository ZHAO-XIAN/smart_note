from PIL import Image
import pytesseract
import re
import io
from typing import List, Optional

def extract_text_from_image(img_bytes: bytes) -> List[str]:
    """從圖片字節中提取英文單字"""
    # 轉換為灰階圖像以提高 OCR 準確度
    img = Image.open(io.BytesIO(img_bytes)).convert("L")
    
    # 使用 pytesseract 進行 OCR
    text = pytesseract.image_to_string(img, lang="eng")
    
    # 提取英文單字（只保留字母）
    words = re.findall(r"[A-Za-z]+", text)
    
    # 去重、轉小寫、排序
    unique_words = sorted(set(w.lower() for w in words if len(w) > 1))  # 排除單字母
    
    return unique_words