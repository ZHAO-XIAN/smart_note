from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# llm 模型請求和回應結構
# --------------------------
class WordRequest(BaseModel):
    words: List[str]

class WordResponse(BaseModel):
    word: str
    response: str
    # 結構化數據
    translation: Optional[str] = None
    example_sentence: Optional[str] = None
    synonyms: Optional[List[str]] = None
    pronunciation: Optional[str] = None

class ChatResponse(BaseModel):
    response: List[WordResponse]

class ModelSwitchRequest(BaseModel):
    provider: str
    api_key: Optional[str] = None

class ModelConfigResponse(BaseModel):
    current_provider: str
    chat_model: str
    available_providers: List[str]
# --------------------------

# ocr 請求和回應結構
# --------------------------
class OCRResponse(BaseModel):
    words: List[str]
    image_processed: bool
# --------------------------

# user 請求和回應結構
# --------------------------
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserOut(BaseModel):
    username: str
    email: str
    created_at: datetime
# --------------------------

# wordbook 請求和回應結構
# --------------------------
class WordBookCreate(BaseModel):
    name: str
    description: Optional[str] = None

class WordBookUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class WordBookResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    user_id: str
    word_count: int
    created_at: datetime
    updated_at: datetime

class WordBookEntry(BaseModel):
    word_id: int
    word: str
    translation: str
    notes: Optional[str] = None
    mastery_level: int = 1

class WordBookEntryCreate(BaseModel):
    word: str
    translation: str
    example_sentence: Optional[str] = None
    pronunciation: Optional[str] = None
    notes: Optional[str] = None
    mastery_level: int = 1

class WordBookEntryUpdate(BaseModel):
    notes: Optional[str] = None
    mastery_level: Optional[int] = None
# --------------------------

# wordhistory 請求和回應結構
# --------------------------
class WordHistoryRecord(BaseModel):
    id: int
    word: str
    translation: str
    example_sentence: Optional[str] = None
    pronunciation: Optional[str] = None
    synonyms: Optional[List[str]] = None  # 修改為 List[str] 類型
    definition: Optional[str] = None
    query_time: datetime
    query_count: Optional[int] = 1
    user_id: str
    is_favorited: bool = False
    parsing_confidence: Optional[float] = None  # 修改為 float 類型
    model_used: Optional[str] = None
    parsing_methods: Optional[List[str]] = None  # 修改為 List[str] 類型

class WordHistoryResponse(BaseModel):
    records: List[WordHistoryRecord]
    total_count: int
    page: int
    page_size: int

class WordStatsResponse(BaseModel):
    total_queries: int
    unique_words: int
    favorite_count: int
    most_queried_words: List[dict]
    daily_stats: List[dict]

class FavoriteWordCreate(BaseModel):
    word: str
    translation: str
    ex_sentence: Optional[str] = None
    similar_words: Optional[List[str]] = None


class RecentWordResponse(BaseModel):
    recent_words: List[WordHistoryRecord]
    limit: int
# --------------------------

# words 請求和回應結構
# --------------------------
class WordSearchResponse(BaseModel):
    id: int
    word: str
    translation: str
    query_count: int
    last_queried: datetime
    user_notes: Optional[str] = None
    mastery_level: int = 1
    is_favorited: bool = False

class WordSearchResults(BaseModel):
    words: List[WordSearchResponse]
    total_count: int
    page: int
    page_size: int

class WordDetailResponse(BaseModel):
    id: int
    word: str
    translation: str
    ex_sentence: Optional[str] = None
    similar_words: List[str] = []
    query_count: int
    query_history: List[datetime]
    user_notes: Optional[str] = None
    mastery_level: int = 1
    is_favorited: bool = False
    first_queried: datetime
    last_queried: datetime

class WordNotesUpdate(BaseModel):
    notes: str

class WordMasteryUpdate(BaseModel):
    mastery_level: int = Field(ge=1, le=5, description="掌握程度：1-5")

class PopularWordResponse(BaseModel):
    word: str
    translation: str
    query_count: int
    user_count: int
    trend_direction: str  # "up", "down", "stable"
# --------------------------