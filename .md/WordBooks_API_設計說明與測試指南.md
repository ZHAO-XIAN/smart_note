# 📚 **WordBooks API 設計說明與測試指南**

## 📋 **項目概述**
完整的單字表管理 API，支援用戶創建、管理個人單字表，並在單字表中添加、編輯、刪除單字。

---

## 🏗️ **架構設計**

### **1. 技術選擇**
- **FastAPI** - 高性能的 Web 框架
- **Pydantic** - 資料驗證和序列化
- **JWT認證** - 安全的用戶認證
- **JSON檔案存儲** - 快速開發，後續可遷移到資料庫

### **2. 檔案結構**
```
routes/
└── wordbooks.py          # 單字表管理 API
    ├── Pydantic 模型
    ├── 工具函數
    ├── 認證中間件
    └── 8個核心 API 端點
```

### **3. 暫時使用 JSON 檔案存儲**
- 便於快速開發和測試
- 後續可輕鬆遷移到資料庫
- 使用 `wordbooks.json` 檔案

---

## 🔧 **Pydantic 模型設計**

### **創建相關模型**
```python
class WordBookCreate(BaseModel):
    name: str
    description: Optional[str] = None

class WordBookEntryCreate(BaseModel):
    word: str
    translation: str
    notes: Optional[str] = None
    mastery_level: int = 1
```

### **更新相關模型**
```python
class WordBookUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class WordBookEntryUpdate(BaseModel):
    notes: Optional[str] = None
    mastery_level: Optional[int] = None
```

### **回應模型**
```python
class WordBookResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    user_id: int
    word_count: int
    created_at: datetime
    updated_at: datetime
```

---

## 🔐 **安全認證**

### **JWT Bearer Token 認證**
```python
def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    """獲取當前用戶"""
    try:
        payload = decode_access_token(credentials.credentials)
        username = payload.get("sub")
        # 驗證用戶存在性
        return user_data
    except Exception:
        raise HTTPException(status_code=401, detail="憑證無效")
```

### **權限控制**
- 每個端點都需要用戶認證
- 確保用戶只能操作自己的單字表
- 防止未授權存取

---

## 🎯 **API 端點詳細說明**

### **1. 獲取用戶的所有單字表**
```http
GET /wordbooks/
Authorization: Bearer <token>
```

**回應範例**:
```json
[
  {
    "id": 1,
    "name": "TOEIC 核心單字",
    "description": "TOEIC 考試常用單字",
    "user_id": "john_doe",
    "word_count": 25,
    "created_at": "2025-01-15T10:00:00",
    "updated_at": "2025-01-15T15:30:00"
  }
]
```

### **2. 創建新單字表**
```http
POST /wordbooks/
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "TOEIC 核心單字",
  "description": "TOEIC 考試常用單字"
}
```

### **3. 獲取特定單字表**
```http
GET /wordbooks/{wordbook_id}
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "id": 1,
  "name": "TOEIC 核心單字",
  "description": "TOEIC 考試常用單字",
  "user_id": "john_doe",
  "words": [
    {
      "word_id": 1,
      "word": "accomplish",
      "translation": "完成、達成",
      "notes": "商務英語常用",
      "mastery_level": 3,
      "added_at": "2025-01-15T10:30:00"
    }
  ],
  "created_at": "2025-01-15T10:00:00",
  "updated_at": "2025-01-15T15:30:00"
}
```

### **4. 更新單字表**
```http
PUT /wordbooks/{wordbook_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "TOEIC 核心單字 2025",
  "description": "更新版的 TOEIC 考試常用單字"
}
```

### **5. 刪除單字表**
```http
DELETE /wordbooks/{wordbook_id}
Authorization: Bearer <token>
```

### **6. 添加單字到單字表**
```http
POST /wordbooks/{wordbook_id}/words
Authorization: Bearer <token>
Content-Type: application/json

{
  "word": "accomplish",
  "translation": "完成、達成",
  "notes": "商務英語常用",
  "mastery_level": 3
}
```

### **7. 從單字表移除單字**
```http
DELETE /wordbooks/{wordbook_id}/words/{word_id}
Authorization: Bearer <token>
```

### **8. 更新單字表中的單字**
```http
PUT /wordbooks/{wordbook_id}/words/{word_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "notes": "已完全掌握",
  "mastery_level": 5
}
```

---

## 📊 **資料結構**

### **wordbooks.json 格式**
```json
{
  "wordbooks": [
    {
      "id": 1,
      "name": "TOEIC 核心單字",
      "description": "TOEIC 考試常用單字",
      "user_id": "john_doe",
      "words": [
        {
          "word_id": 1,
          "word": "accomplish",
          "translation": "完成、達成",
          "notes": "商務英語常用",
          "mastery_level": 3,
          "added_at": "2025-01-15T10:30:00"
        }
      ],
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:30:00"
    }
  ],
  "next_id": 2
}
```

### **掌握程度說明**
- **1**: 初學 (剛接觸)
- **2**: 了解 (知道意思)
- **3**: 熟悉 (能理解和識別)
- **4**: 掌握 (能正確使用)
- **5**: 精通 (完全掌握)

---

## 🔧 **功能特色**

### **1. 完整的 CRUD 操作**
- ✅ 創建單字表
- ✅ 讀取單字表列表和詳情
- ✅ 更新單字表資訊
- ✅ 刪除單字表
- ✅ 單字表內的單字管理

### **2. 資料驗證**
- 檢查單字表名稱重複
- 檢查單字是否已存在於單字表中
- 輸入資料格式驗證
- 掌握程度範圍驗證

### **3. 錯誤處理**
- 適當的 HTTP 狀態碼
- 詳細的錯誤訊息
- 用戶友好的回應格式

---

## 🧪 **測試指南**

### **前置準備**

1. **確保後端服務運行**
```bash
cd text_interpreter
python main.py
```

2. **註冊並登入獲取 Token**
```bash
# 註冊用戶
curl -X POST "http://127.0.0.1:8000/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123"
  }'

# 登入獲取 token
curl -X POST "http://127.0.0.1:8000/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "testpass123"
  }'
```

3. **記錄 Token**
```bash
# 假設獲得的 token 是
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### **測試步驟**

#### **步驟 1: 創建單字表**
```bash
curl -X POST "http://127.0.0.1:8000/wordbooks/" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TOEIC 核心單字",
    "description": "TOEIC 考試常用單字"
  }'
```

**預期回應**:
```json
{
  "id": 1,
  "name": "TOEIC 核心單字",
  "description": "TOEIC 考試常用單字",
  "user_id": "testuser",
  "word_count": 0,
  "created_at": "2025-01-17T10:00:00",
  "updated_at": "2025-01-17T10:00:00"
}
```

#### **步驟 2: 獲取單字表列表**
```bash
curl -X GET "http://127.0.0.1:8000/wordbooks/" \
  -H "Authorization: Bearer $TOKEN"
```

#### **步驟 3: 添加單字到單字表**
```bash
curl -X POST "http://127.0.0.1:8000/wordbooks/1/words" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "word": "accomplish",
    "translation": "完成、達成",
    "notes": "商務英語常用",
    "mastery_level": 3
  }'
```

#### **步驟 4: 獲取單字表詳情**
```bash
curl -X GET "http://127.0.0.1:8000/wordbooks/1" \
  -H "Authorization: Bearer $TOKEN"
```

#### **步驟 5: 更新單字掌握程度**
```bash
curl -X PUT "http://127.0.0.1:8000/wordbooks/1/words/1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "已完全掌握",
    "mastery_level": 5
  }'
```

#### **步驟 6: 更新單字表資訊**
```bash
curl -X PUT "http://127.0.0.1:8000/wordbooks/1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TOEIC 核心單字 2025",
    "description": "更新版的 TOEIC 考試常用單字"
  }'
```

#### **步驟 7: 從單字表移除單字**
```bash
curl -X DELETE "http://127.0.0.1:8000/wordbooks/1/words/1" \
  -H "Authorization: Bearer $TOKEN"
```

#### **步驟 8: 刪除單字表**
```bash
curl -X DELETE "http://127.0.0.1:8000/wordbooks/1" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🐛 **錯誤測試**

### **1. 測試未授權存取**
```bash
curl -X GET "http://127.0.0.1:8000/wordbooks/"
# 預期: 401 Unauthorized
```

### **2. 測試重複單字表名稱**
```bash
# 創建第一個單字表
curl -X POST "http://127.0.0.1:8000/wordbooks/" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "測試單字表"}'

# 創建同名單字表
curl -X POST "http://127.0.0.1:8000/wordbooks/" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "測試單字表"}'
# 預期: 400 Bad Request - 單字表名稱已存在
```

### **3. 測試重複單字**
```bash
# 添加第一個單字
curl -X POST "http://127.0.0.1:8000/wordbooks/1/words" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"word": "test", "translation": "測試"}'

# 添加同樣的單字
curl -X POST "http://127.0.0.1:8000/wordbooks/1/words" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"word": "test", "translation": "測試"}'
# 預期: 400 Bad Request - 單字已存在於此單字表
```

### **4. 測試不存在的資源**
```bash
# 獲取不存在的單字表
curl -X GET "http://127.0.0.1:8000/wordbooks/999" \
  -H "Authorization: Bearer $TOKEN"
# 預期: 404 Not Found - 單字表不存在

# 刪除不存在的單字
curl -X DELETE "http://127.0.0.1:8000/wordbooks/1/words/999" \
  -H "Authorization: Bearer $TOKEN"
# 預期: 404 Not Found - 單字不存在於此單字表
```

---

## 📈 **使用 FastAPI 文檔測試**

### **1. 啟動服務後訪問**
```
http://127.0.0.1:8000/docs
```

### **2. 測試流程**
1. 先測試 `/register` 和 `/login` 端點
2. 複製獲得的 access_token
3. 點擊頁面右上角的 "Authorize" 按鈕
4. 輸入 `Bearer <your_token>`
5. 測試所有 wordbooks 相關端點

### **3. 互動式測試**
- 使用 Swagger UI 的 "Try it out" 功能
- 查看請求和回應的詳細格式
- 測試各種錯誤情況

---

## 📋 **測試檢查清單**

### **基本功能測試**
- [ ] 創建單字表
- [ ] 獲取單字表列表
- [ ] 獲取單字表詳情
- [ ] 更新單字表
- [ ] 刪除單字表
- [ ] 添加單字到單字表
- [ ] 更新單字表中的單字
- [ ] 從單字表移除單字

### **安全性測試**
- [ ] 未授權存取返回 401
- [ ] 無效 token 返回 401
- [ ] 跨用戶資料隔離

### **資料驗證測試**
- [ ] 重複單字表名稱檢查
- [ ] 重複單字檢查
- [ ] 必填欄位驗證
- [ ] 掌握程度範圍驗證

### **錯誤處理測試**
- [ ] 不存在的單字表返回 404
- [ ] 不存在的單字返回 404
- [ ] 無效的請求格式返回 400
- [ ] 適當的錯誤訊息回應

---

## 🔄 **後續優化方向**

### **1. 資料庫遷移**
- 改用 SQLAlchemy 和 PostgreSQL/MySQL
- 支援複雜查詢和關聯
- 提升資料一致性和性能

### **2. 功能擴展**
- 單字表分享功能
- 匯入/匯出功能 (CSV, JSON)
- 單字學習統計
- 搜索和篩選功能

### **3. 性能優化**
- 分頁查詢
- 快取機制
- 資料庫索引優化
- API 回應時間監控

### **4. 安全性增強**
- API 率限制
- 輸入清理和驗證
- 資料加密
- 稽核日誌

---

## 🎯 **總結**

這個 WordBooks API 提供了完整的單字表管理功能，支援：

✅ **8個完整的 API 端點**  
✅ **JWT 安全認證**  
✅ **完整的資料驗證**  
✅ **友好的錯誤處理**  
✅ **詳細的測試指南**  

通過系統化的測試，確保所有功能正常運作，為用戶提供穩定可靠的個人化學習體驗。

---

**文檔版本**: 1.0  
**最後更新**: 2025年7月17日  
**作者**: GitHub Copilot  
**測試狀態**: 待測試
