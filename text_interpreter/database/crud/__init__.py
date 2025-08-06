# text_interpreter/database/crud/__init__.py
"""
CRUD 操作模組

提供資料庫的增刪改查操作，包含：
- user_crud: 用戶相關操作
- word_crud: 單字相關操作
"""

from .user_crud import user_crud
from .word_crud import word_crud

__all__ = [
    "user_crud",
    "word_crud"
]
