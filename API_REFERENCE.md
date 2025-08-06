# API 快速參考指南

## 🚀 基礎資訊

- **Base URL**: `http://localhost:8000`
- **API 文檔**: `http://localhost:8000/docs` (Swagger UI)
- **認證方式**: JWT Bearer Token

## 🔐 認證端點

### 用戶註冊
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "username"
}
```

### 用戶登入
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com", 
  "password": "password123"
}

Response:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "user": {...}
}
```

## 📝 文字識別與翻譯

### OCR 文字識別
```http
POST /ocr/extract-text
Authorization: Bearer {token}
Content-Type: multipart/form-data

form-data:
  file: [image file]
```

### 翻譯文字
```http
POST /chat/translate
Authorization: Bearer {token}
Content-Type: application/json

{
  "text": "Hello world",
  "target_language": "zh-TW",
  "source_language": "en"
}
```

### 智能解析
```http
POST /chat/analyze
Authorization: Bearer {token} 
Content-Type: application/json

{
  "text": "Hello world",
  "analysis_type": "grammar"
}
```

## 📚 單字管理

### 收藏單字
```http
POST /words/
Authorization: Bearer {token}
Content-Type: application/json

{
  "word": "hello",
  "translation": "你好",
  "pronunciation": "/həˈləʊ/",
  "definition": "used as a greeting",
  "example": "Hello, how are you?"
}
```

### 獲取收藏單字列表
```http
GET /words/?page=1&limit=20&search=hello
Authorization: Bearer {token}
```

### 更新單字
```http
PUT /words/{word_id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "word": "hello",
  "translation": "你好",
  "notes": "常用問候語"
}
```

### 刪除單字
```http
DELETE /words/{word_id}
Authorization: Bearer {token}
```

## 📖 單字本管理

### 創建單字本
```http
POST /wordbooks/
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "日常用語",
  "description": "日常生活常用英語單字"
}
```

### 獲取單字本列表
```http
GET /wordbooks/
Authorization: Bearer {token}
```

### 單字本詳情
```http
GET /wordbooks/{wordbook_id}
Authorization: Bearer {token}
```

### 添加單字到單字本
```http
POST /wordbooks/{wordbook_id}/words/{word_id}
Authorization: Bearer {token}
```

## 📊 學習記錄

### 獲取學習歷史
```http
GET /wordhistory/?page=1&limit=20
Authorization: Bearer {token}
```

### 獲取學習統計
```http
GET /wordhistory/stats
Authorization: Bearer {token}

Response:
{
  "total_searches": 150,
  "total_words_saved": 45,
  "daily_activity": [...],
  "popular_words": [...],
  "recent_activity": [...]
}
```

## 🔍 搜尋功能

### 搜尋單字
```http
GET /words/search?q=hello&page=1&limit=10
Authorization: Bearer {token}
```

### 搜尋單字本
```http
GET /wordbooks/search?q=daily&page=1&limit=10
Authorization: Bearer {token}
```

## 👤 用戶管理

### 獲取用戶資訊
```http
GET /auth/me
Authorization: Bearer {token}
```

### 更新用戶資訊
```http
PUT /auth/me
Authorization: Bearer {token}
Content-Type: application/json

{
  "username": "new_username",
  "email": "new_email@example.com"
}
```

### 修改密碼
```http
POST /auth/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "current_password": "old_password",
  "new_password": "new_password"
}
```

## 📱 LINE Bot 整合

### Webhook 端點
```http
POST /line/webhook
Content-Type: application/json
X-Line-Signature: {signature}

{
  "events": [...],
  "destination": "..."
}
```

## ⚠️ 錯誤處理

### 常見錯誤碼

| 狀態碼 | 說明 |
|--------|------|
| 400 | 請求參數錯誤 |
| 401 | 未授權，需要登入 |
| 403 | 權限不足 |
| 404 | 資源不存在 |
| 422 | 數據驗證失敗 |
| 500 | 伺服器內部錯誤 |

### 錯誤回應格式
```json
{
  "detail": "Error message",
  "error_code": "VALIDATION_ERROR",
  "field": "email"
}
```

## 📝 請求限制

- **檔案上傳**: 最大 10MB
- **文字長度**: 最大 5000 字符
- **請求頻率**: 每分鐘 60 次請求
- **Token 有效期**: 24 小時

## 🧪 測試範例

### 使用 cURL 測試

```bash
# 註冊用戶
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","username":"testuser"}'

# 登入獲取 Token
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# 使用 Token 獲取用戶資訊
curl -X GET "http://localhost:8000/auth/me" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 使用 Python requests

```python
import requests

# 登入
response = requests.post(
    'http://localhost:8000/auth/login',
    json={'email': 'test@example.com', 'password': 'test123'}
)
token = response.json()['access_token']

# 翻譯文字
headers = {'Authorization': f'Bearer {token}'}
response = requests.post(
    'http://localhost:8000/chat/translate',
    json={'text': 'Hello world', 'target_language': 'zh-TW'},
    headers=headers
)
print(response.json())
```

## 📚 更多資訊

- 完整 API 文檔: `http://localhost:8000/docs`
- ReDoc 文檔: `http://localhost:8000/redoc`
- OpenAPI 規格: `http://localhost:8000/openapi.json`
