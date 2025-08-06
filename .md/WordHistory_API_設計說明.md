# 📊 **WordHistory API 設計說明**

## 📋 **項目概述**
完整的單字查詢記錄管理系統，提供查詢歷史追蹤、統計分析、收藏管理等功能。

---

## 🏗️ **架構設計**

### **1. 技術選擇**
- **FastAPI** - 高性能的 Web 框架
- **Pydantic** - 資料驗證和序列化
- **JWT認證** - 安全的用戶認證
- **JSON檔案存儲** - 快速開發，後續可遷移到資料庫
- **自動記錄** - 與 chat API 整合，自動記錄查詢

### **2. 檔案結構**
```
routes/
├── wordhistory.py           # 查詢記錄管理 API
├── chat.py                  # 修改後支援自動記錄
services/
├── wordhistory_utils.py     # 查詢記錄工具函數
models/
├── schemas.py               # 新增查詢記錄相關模型
data/
├── wordhistory.json         # 查詢記錄存儲
├── favorites.json           # 收藏單字存儲
```

### **3. 資料存儲設計**
- `wordhistory.json` - 儲存所有用戶的查詢記錄
- `favorites.json` - 儲存用戶收藏的單字
- 支援資料分頁和篩選
- 後續可輕鬆遷移到資料庫

---

## 🔧 **Pydantic 模型設計**

### **查詢記錄模型**
```python
class WordHistoryRecord(BaseModel):
    id: int
    word: str
    translation: str
    query_time: datetime
    user_id: str
    is_favorited: bool = False

class WordHistoryResponse(BaseModel):
    records: List[WordHistoryRecord]
    total_count: int
    page: int
    page_size: int
```

### **統計模型**
```python
class WordStatsResponse(BaseModel):
    total_queries: int           # 總查詢次數
    unique_words: int           # 不重複單字數
    favorite_count: int         # 收藏單字數
    most_queried_words: List[dict]  # 最常查詢的單字
    daily_stats: List[dict]     # 每日查詢統計
```

### **收藏和最近查詢模型**
```python
class FavoriteWordCreate(BaseModel):
    word: str
    translation: str

class RecentWordResponse(BaseModel):
    recent_words: List[WordHistoryRecord]
    limit: int
```

---

## 🎯 **API 端點詳細說明**

### **1. 獲取查詢記錄**
```http
GET /history/words?page=1&page_size=20&word_filter=test
Authorization: Bearer <token>
```

**查詢參數**:
- `page`: 頁碼 (預設: 1)
- `page_size`: 每頁數量 (預設: 20, 最大: 100)
- `word_filter`: 單字篩選 (可選)

**回應範例**:
```json
{
  "records": [
    {
      "id": 1,
      "word": "accomplish",
      "translation": "完成、達成",
      "query_time": "2025-07-17T10:30:00",
      "user_id": "john_doe",
      "is_favorited": true
    }
  ],
  "total_count": 25,
  "page": 1,
  "page_size": 20
}
```

### **2. 獲取查詢統計**
```http
GET /history/stats
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "total_queries": 150,
  "unique_words": 75,
  "favorite_count": 12,
  "most_queried_words": [
    {"word": "accomplish", "count": 5},
    {"word": "efficient", "count": 3}
  ],
  "daily_stats": [
    {"date": "2025-07-17", "queries": 8},
    {"date": "2025-07-16", "queries": 12}
  ]
}
```

### **3. 收藏單字**
```http
POST /history/favorite
Authorization: Bearer <token>
Content-Type: application/json

{
  "word": "accomplish",
  "translation": "完成、達成"
}
```

### **4. 取消收藏**
```http
DELETE /history/favorite/{word_id}
Authorization: Bearer <token>
```

### **5. 獲取最近查詢**
```http
GET /history/recent?limit=10
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "recent_words": [
    {
      "id": 5,
      "word": "efficient",
      "translation": "有效率的",
      "query_time": "2025-07-17T15:30:00",
      "user_id": "john_doe",
      "is_favorited": false
    }
  ],
  "limit": 10
}
```

### **6. 獲取收藏清單**
```http
GET /history/favorites
Authorization: Bearer <token>
```

### **7. 清除查詢記錄**
```http
DELETE /history/clear?confirm=true
Authorization: Bearer <token>
```

---

## 🔄 **自動記錄機制**

### **與 Chat API 整合**
修改了 `routes/chat.py`，在用戶查詢單字時自動記錄：

```python
@router.post("", response_model=ChatResponse)
async def generate_word_info(
    request: WordRequest,
    current_user: dict = Depends(get_current_user)  # 新增認證
):
    # ...生成回應...
    
    # 自動記錄查詢歷史
    translation = extract_translation_from_response(reply_text)
    add_word_query_record(
        user_id=current_user["username"],
        word=word,
        translation=translation
    )
```

### **智能翻譯提取**
使用正則表達式從 AI 回應中自動提取中文翻譯：
- 尋找「翻譯：」、「中文翻譯：」等關鍵字
- 提取第一項內容
- 清理標點符號和格式
- 確保翻譯內容合理

---

## 🛠️ **核心工具函數**

### **wordhistory_utils.py 功能概覽**

| 函數 | 功能 | 用途 |
|------|------|------|
| `load_word_history()` | 載入查詢記錄 | 讀取 JSON 檔案 |
| `save_word_history()` | 儲存查詢記錄 | 寫入 JSON 檔案 |
| `add_word_query_record()` | 添加查詢記錄 | 自動記錄機制 |
| `get_user_word_history()` | 獲取用戶記錄 | 支援分頁和篩選 |
| `get_user_word_stats()` | 獲取統計資料 | 多維度分析 |
| `add_favorite_word()` | 添加收藏 | 收藏管理 |
| `remove_favorite_word()` | 移除收藏 | 收藏管理 |
| `get_recent_words()` | 獲取最近查詢 | 去重和限制數量 |

### **資料處理特色**
- **自動去重**: 最近查詢會自動去除重複單字
- **時間排序**: 所有記錄按時間倒序排列
- **跨表關聯**: 自動標記收藏狀態
- **分頁支援**: 高效的大數據處理
- **用戶隔離**: 確保資料安全性

---

## 📊 **資料結構設計**

### **wordhistory.json 格式**
```json
{
  "records": [
    {
      "id": 1,
      "word": "accomplish",
      "translation": "完成、達成",
      "query_time": "2025-07-17T10:30:00",
      "user_id": "john_doe",
      "is_favorited": false
    }
  ],
  "next_id": 2
}
```

### **favorites.json 格式**
```json
{
  "favorites": [
    {
      "id": 1,
      "word": "accomplish",
      "translation": "完成、達成",
      "user_id": "john_doe",
      "favorited_at": "2025-07-17T11:00:00"
    }
  ],
  "next_id": 2
}
```

---

## 🔧 **功能特色**

### **1. 智能記錄**
- ✅ 自動記錄查詢
- ✅ 智能翻譯提取
- ✅ 無感知整合
- ✅ 錯誤容錯機制

### **2. 強大的查詢功能**
- ✅ 分頁查詢
- ✅ 單字篩選
- ✅ 時間排序
- ✅ 收藏狀態標記

### **3. 詳細的統計分析**
- ✅ 總查詢次數
- ✅ 不重複單字數
- ✅ 最常查詢統計
- ✅ 每日查詢趨勢（7天）

### **4. 個人化收藏**
- ✅ 收藏管理
- ✅ 快速存取
- ✅ 重複檢查
- ✅ 批量操作

### **5. 隱私和安全**
- ✅ JWT 身份驗證
- ✅ 用戶資料隔離
- ✅ 權限控制
- ✅ 安全的資料操作

---

## 🧪 **測試場景**

### **基本功能測試**
1. **查詢記錄**: 使用 `/chat` 查詢單字，檢查自動記錄
2. **分頁測試**: 測試不同頁碼和頁面大小
3. **篩選測試**: 使用 word_filter 參數
4. **收藏功能**: 添加和移除收藏
5. **統計功能**: 驗證統計數據準確性

### **邊界測試**
- 大量查詢記錄的性能
- 空結果的處理
- 無效參數的錯誤處理
- 權限驗證

### **整合測試**
- 與 wordbooks 系統的整合
- 多用戶並發測試
- 跨API的資料一致性

---

## 📈 **使用流程**

### **用戶查詢流程**
1. 用戶透過 `/chat` API 查詢單字
2. 系統自動記錄查詢到 `wordhistory.json`
3. 用戶可透過 `/history/words` 查看記錄
4. 用戶可收藏喜歡的單字
5. 系統提供統計和分析功能

### **資料流向**
```
Chat API (查詢單字) 
    ↓ 自動記錄
WordHistory (查詢記錄)
    ↓ 分析處理
Statistics (統計數據)
    ↓ 個人化
Favorites (收藏管理)
```

---

## 🚀 **後續優化方向**

### **1. 資料庫遷移**
- 使用 SQLAlchemy 和關聯式資料庫
- 優化查詢性能和索引
- 支援複雜的統計查詢

### **2. 功能擴展**
- 學習曲線分析
- 單字掌握度追蹤
- 個人化推薦系統
- 匯出學習報告

### **3. 性能優化**
- 快取熱門查詢
- 非同步處理
- 批量操作優化
- 資料壓縮

### **4. 分析功能**
- 學習習慣分析
- 記憶曲線追蹤
- 個人化建議
- 社群比較功能

---

## 🎯 **總結**

這個 WordHistory API 提供了完整的查詢記錄管理功能：

✅ **7個核心 API 端點**  
✅ **自動記錄機制**  
✅ **智能翻譯提取**  
✅ **分頁和篩選**  
✅ **統計分析功能**  
✅ **收藏管理**  
✅ **用戶隔離和安全**  

通過與現有的 chat 系統無縫整合，為用戶提供了完整的學習歷程追蹤和個人化體驗。

---

**文檔版本**: 1.0  
**最後更新**: 2025年7月17日  
**作者**: GitHub Copilot  
**整合狀態**: 已完成並準備測試
