# 🛣️ API 路由詳解

## 🎯 學習目標
學完這個章節，你將了解：
1. FastAPI 路由系統的工作原理
2. HTTP 方法（GET、POST、PUT、DELETE）的使用
3. 請求和回應的處理方式
4. 依賴注入在路由中的應用
5. 錯誤處理和狀態碼

---

## 📁 檔案清單
- `routes/auth_route.py` - 認證相關 API（註冊、登入）
- `routes/chat.py` - AI 聊天和翻譯 API
- `routes/ocr.py` - OCR 圖片識別 API
- `routes/wordhistory.py` - 單字歷史記錄 API
- `routes/wordbooks.py` - 單字本管理 API
- `routes/words.py` - 單字管理 API

---

## 🔐 auth_route.py - 認證路由詳解

### 🤔 什麼是 API 路由？

想像 API 路由就像「餐廳的服務生」：
- 🍽️ 客人（前端）點餐（發送請求）
- 📝 服務生（路由）記錄訂單
- 👨‍🍳 廚師（服務層）準備餐點
- 🍕 服務生送餐（回傳回應）

### 第一部分：路由設定

```python
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

# 導入需要的服務和模型
from database.connection import get_async_db
from database.crud.user_crud import user_crud
from services.user_service import user_service, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
from models.schemas import UserCreate, UserLogin, Token, UserOut

router = APIRouter(prefix="/api")  # 路由前綴
```

**🤔 為什麼要用 APIRouter？**

APIRouter 讓我們可以：
- 📂 組織相關的 API 端點
- 🏷️ 設定統一的前綴（`/api`）
- 🔧 方便在 main.py 中註冊

### 第二部分：用戶註冊 API

```python
@router.post("/register", response_model=dict)
async def register_user(
    user: UserCreate,                      # 請求資料
    db: AsyncSession = Depends(get_async_db)  # 資料庫依賴注入
):
    """註冊新用戶"""
    # 1. 檢查用戶名是否存在
    existing_user = await user_crud.get_user_by_username(db, user.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用戶名已存在"
        )
    
    # 2. 檢查 email 是否存在
    existing_email = await user_crud.get_user_by_email(db, user.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="電子郵件已被使用"
        )
    
    # 3. 創建新用戶
    hashed_password = user_service.get_password_hash(user.password)
    db_user = await user_crud.create_user(
        db=db,
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    
    # 4. 回傳成功訊息
    return {
        "message": "用戶註冊成功",
        "username": db_user.username,
        "email": db_user.email
    }
```

**🤔 讓我們逐步分析這個 API：**

1. **裝飾器 `@router.post`**：
   - 定義這是一個 POST 請求
   - URL 路徑是 `/api/register`
   - 回應格式是 `dict`

2. **函數參數**：
   - `user: UserCreate` - 自動驗證請求資料
   - `db: AsyncSession = Depends(get_async_db)` - 依賴注入資料庫連接

3. **業務邏輯**：
   - 檢查重複（用戶名、信箱）
   - 加密密碼
   - 創建用戶
   - 回傳結果

4. **錯誤處理**：
   - 使用 `HTTPException` 回傳錯誤
   - 明確的錯誤訊息

### 第三部分：用戶登入 API

```python
@router.post("/login", response_model=Token)
async def login_user(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_async_db)
):
    """用戶登入"""
    # 1. 驗證用戶憑證
    user = await user_service.authenticate_user(db, user_data.email, user_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="帳號或密碼錯誤",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 2. 生成 JWT Token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = user_service.create_access_token(
        data={"sub": user.email, "user_id": user.id},
        expires_delta=access_token_expires
    )
    
    # 3. 回傳 Token
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60  # 秒數
    }
```

**🤔 JWT Token 是什麼？**

JWT（JSON Web Token）像是「數位身分證」：

```
前端發送：用戶名 + 密碼
後端回傳：JWT Token（包含用戶資訊的加密字串）
前端保存：存在 localStorage 或 cookie
後續請求：攜帶 Token 證明身分
```

**JWT 的結構**：
```
xxxxx.yyyyy.zzzzz
  ↓     ↓     ↓
header.payload.signature
```

---

## 🤖 chat.py - AI 聊天路由詳解

### 第一部分：取得模型配置

```python
@router.get("/model_config", response_model=ModelConfigResponse)
async def get_model_config():
    """取得當前 AI 模型配置"""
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
```

**🤔 這個 API 的作用是什麼？**

- 🔍 讓前端知道目前使用哪個 AI 模型
- 📋 顯示所有可用的模型選項
- ⚙️ 提供切換模型的依據

### 第二部分：切換 AI 模型

```python
@router.post("/switch_model")
async def switch_model(request: ModelSwitchRequest):
    """切換 AI 模型"""
    from services.llm_client import init_model, model as global_model

    # 1. 驗證模型提供商
    if request.provider not in ["gemini", "openai", "claude", "groq"]:
        raise HTTPException(status_code=400, detail="不支援的模型提供商")
    
    # 2. 更新配置
    ModelConfig.PROVIDER = request.provider
    if request.api_key:
        setattr(ModelConfig, f"{request.provider.upper()}_API_KEY", request.api_key)

    # 3. 初始化新模型
    try:
        if ModelConfig.PROVIDER == "gemini":
            genai.configure(api_key=ModelConfig.GEMINI_API_KEY)
        # ... 其他模型初始化
        
        return {"message": f"已成功切換到 {request.provider} 模型"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"模型切換失敗: {str(e)}")
```

**🤔 為什麼需要動態切換模型？**

不同 AI 模型有不同特色：
- 💰 **成本考量** - Gemini 較便宜，GPT-4 較貴
- ⚡ **速度考量** - 有些模型回應更快
- 🎯 **準確度考量** - 某些模型在特定任務表現更好

### 第三部分：單字翻譯 API（核心功能）

```python
@router.post("/word", response_model=WordResponse)
async def analyze_word(
    request: WordRequest,
    current_user: User = Depends(get_current_user),  # 認證依賴
    db: AsyncSession = Depends(get_async_db)
):
    """分析單字並保存到歷史記錄"""
    try:
        # 1. 呼叫 AI 進行翻譯
        ai_response = await generate_response(request.text)
        
        # 2. 解析 AI 回應的結構化資訊
        structured_info = extract_structured_info(ai_response)
        
        # 3. 保存到歷史記錄
        history_entry = await wordhistory_service.create_word_history(
            db=db,
            user_id=current_user.id,
            word=request.text,
            translation=structured_info.get("translation", ""),
            definition=structured_info.get("definition", ""),
            example=structured_info.get("example", ""),
            ai_response=ai_response,
            model_used=ModelConfig.PROVIDER
        )
        
        # 4. 回傳結果
        return WordResponse(
            word=request.text,
            translation=structured_info.get("translation", ""),
            definition=structured_info.get("definition", ""),
            example=structured_info.get("example", ""),
            pronunciation=structured_info.get("pronunciation", ""),
            word_type=structured_info.get("word_type", ""),
            ai_response=ai_response,
            history_id=history_entry.id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"翻譯處理失敗: {str(e)}")
```

**🤔 這個 API 的完整流程是什麼？**

```
1. 🔐 驗證用戶身分 (current_user)
2. 📝 接收前端傳來的單字
3. 🤖 呼叫 AI 模型進行翻譯
4. 🔍 解析 AI 回應，提取結構化資訊
5. 💾 保存到資料庫歷史記錄
6. 📤 回傳格式化的結果給前端
```

---

## 🔍 HTTP 方法和狀態碼

### HTTP 方法的使用原則

```python
# GET - 獲取資料（查詢）
@router.get("/words")           # 取得單字列表
@router.get("/words/{word_id}") # 取得特定單字

# POST - 創建資料
@router.post("/words")          # 新增單字
@router.post("/login")          # 用戶登入

# PUT - 更新整個資源
@router.put("/words/{word_id}") # 完整更新單字

# PATCH - 部分更新
@router.patch("/words/{word_id}") # 部分更新單字

# DELETE - 刪除資料
@router.delete("/words/{word_id}") # 刪除單字
```

### 常用的 HTTP 狀態碼

```python
# 成功回應
200 OK              # 請求成功
201 Created         # 資源創建成功
204 No Content      # 成功但無內容回傳

# 客戶端錯誤
400 Bad Request     # 請求格式錯誤
401 Unauthorized    # 未認證
403 Forbidden       # 無權限
404 Not Found       # 資源不存在
422 Unprocessable Entity  # 資料驗證失敗

# 伺服器錯誤
500 Internal Server Error  # 伺服器內部錯誤
```

---

## 🔧 依賴注入系統

### 🤔 什麼是依賴注入？

依賴注入讓函數「不用自己準備工具」：

```python
# 沒有依賴注入：函數要自己準備一切
def bad_api_function():
    db = create_database_connection()  # 自己建立連接
    user = authenticate_user()         # 自己認證用戶
    # ... 處理業務邏輯

# 有依賴注入：工具由 FastAPI 提供
def good_api_function(
    db: AsyncSession = Depends(get_async_db),        # 自動提供 DB
    current_user: User = Depends(get_current_user)   # 自動提供用戶
):
    # ... 專心處理業務邏輯
```

### 常用的依賴

```python
# 資料庫連接
db: AsyncSession = Depends(get_async_db)

# 當前用戶（需要認證）
current_user: User = Depends(get_current_user)

# 可選的當前用戶（不需要認證）
current_user: Optional[User] = Depends(get_current_user_optional)

# 分頁參數
pagination: PaginationParams = Depends(get_pagination_params)
```

---

## 📝 請求和回應模型

### Pydantic 模型的作用

```python
class WordRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=100)
    context: Optional[str] = None

class WordResponse(BaseModel):
    word: str
    translation: str
    definition: str
    example: str
    pronunciation: str
    word_type: str
    ai_response: str
    history_id: int
```

**🤔 為什麼要定義這些模型？**

1. **自動驗證** - FastAPI 自動檢查資料格式
2. **類型安全** - 確保資料類型正確
3. **自動文檔** - 在 `/docs` 中顯示 API 格式
4. **IDE 支援** - 提供代碼補全和錯誤提示

### 驗證規則

```python
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=20, regex="^[a-zA-Z0-9_]+$")
    email: EmailStr  # 自動驗證 email 格式
    password: str = Field(..., min_length=8)
    
    @validator('password')
    def validate_password(cls, v):
        """自定義密碼驗證"""
        if not re.search(r"[A-Za-z]", v):
            raise ValueError('密碼必須包含字母')
        if not re.search(r"\d", v):
            raise ValueError('密碼必須包含數字')
        return v
```

---

## 🚨 錯誤處理最佳實踐

### 統一的錯誤回應

```python
class APIError(HTTPException):
    def __init__(self, status_code: int, message: str, detail: str = None):
        super().__init__(
            status_code=status_code,
            detail={
                "error": True,
                "message": message,
                "detail": detail,
                "timestamp": datetime.utcnow().isoformat()
            }
        )

# 使用範例
if not user:
    raise APIError(404, "用戶不存在", "請檢查用戶 ID 是否正確")
```

### 錯誤處理模式

```python
@router.post("/words")
async def create_word(word_data: WordCreate, db: AsyncSession = Depends(get_async_db)):
    try:
        # 嘗試執行業務邏輯
        result = await word_service.create_word(db, word_data)
        return result
    except ValidationError as e:
        # 資料驗證錯誤
        raise HTTPException(status_code=422, detail=str(e))
    except DuplicateError as e:
        # 重複資料錯誤
        raise HTTPException(status_code=409, detail="單字已存在")
    except Exception as e:
        # 未預期的錯誤
        logger.error(f"創建單字失敗: {str(e)}")
        raise HTTPException(status_code=500, detail="內部伺服器錯誤")
```

---

## 🎯 API 設計最佳實踐

### 1. RESTful 設計原則

```python
# 好的 URL 設計
GET    /api/words              # 取得單字列表
GET    /api/words/{id}         # 取得特定單字
POST   /api/words              # 創建新單字
PUT    /api/words/{id}         # 更新單字
DELETE /api/words/{id}         # 刪除單字

# 巢狀資源
GET    /api/users/{id}/words   # 取得用戶的單字
POST   /api/users/{id}/words   # 為用戶新增單字
```

### 2. 版本控制

```python
# 在前綴中包含版本
router = APIRouter(prefix="/api/v1")
router = APIRouter(prefix="/api/v2")

# 或在 Header 中指定版本
@router.get("/words")
async def get_words(version: str = Header("v1")):
    if version == "v1":
        return await get_words_v1()
    elif version == "v2":
        return await get_words_v2()
```

### 3. 分頁和排序

```python
@router.get("/words")
async def get_words(
    skip: int = Query(0, ge=0),                    # 跳過筆數
    limit: int = Query(10, ge=1, le=100),          # 限制筆數
    sort_by: str = Query("created_at"),            # 排序欄位
    order: str = Query("desc", regex="^(asc|desc)$")  # 排序方向
):
    return await word_service.get_words_paginated(skip, limit, sort_by, order)
```

---

## 🚀 實戰練習

### 練習 1：設計新的 API
設計一個「單字測驗」的 API，需要哪些端點？

### 練習 2：錯誤處理
修改現有的 API，加入更完善的錯誤處理。

### 練習 3：依賴注入
創建一個新的依賴，用來檢查用戶的訂閱狀態。

---

## ❓ 常見問題

**Q: 何時使用 GET vs POST？**
A: GET 用於查詢資料（無副作用），POST 用於創建/修改資料（有副作用）。

**Q: 如何處理大量資料的回傳？**
A: 使用分頁、串流回應或背景任務。

**Q: API 版本控制的最佳做法？**
A: 在 URL 路徑中包含版本號，保持向後兼容。

**Q: 如何測試 API？**
A: 使用 FastAPI 的自動文檔頁面 `/docs` 或 Postman 等工具。

---

## 🔜 下一步

現在你已經理解了 API 路由的設計和實現，接下來我們將探索：

1. 🔧 服務層如何實現複雜的業務邏輯
2. 🔐 認證系統的完整機制
3. 🤖 AI 服務的整合方式

API 路由是「接待員」，現在讓我們看看「後廚」（服務層）是如何工作的！
