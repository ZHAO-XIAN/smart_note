# 📝 **Words API 設計說明**

## 📋 **項目概述**
完整的單字管理系統，提供單字搜索、詳細資訊查看、筆記管理、掌握程度追蹤、熱門統計等功能。

---

## 🏗️ **架構設計**

### **1. 技術選擇**
- **FastAPI** - 高性能的 Web 框架
- **Pydantic** - 資料驗證和序列化
- **JWT認證** - 安全的用戶認證
- **JSON檔案存儲** - 快速開發，後續可遷移到資料庫
- **智能數據整合** - 整合 wordhistory 和 favorites 資料

### **2. 檔案結構**
```
routes/
├── words.py                # 單字管理 API
services/
├── words_utils.py          # 單字管理工具函數
models/
├── schemas.py              # 新增單字相關模型
data/
├── word_notes.json         # 用戶筆記和掌握程度存儲
├── wordhistory.json        # 查詢記錄（復用）
├── favorites.json          # 收藏單字（復用）
```

### **3. 數據整合設計**
- 復用現有的 `wordhistory.json` 作為單字查詢來源
- 復用現有的 `favorites.json` 獲取例句和相似詞
- 新增 `word_notes.json` 存儲用戶筆記和掌握程度
- 智能整合多個數據源提供完整視圖

---

## 🔧 **Pydantic 模型設計**

### **搜索相關模型**
```python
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
```

### **詳細資訊模型**
```python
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
```

### **更新模型**
```python
class WordNotesUpdate(BaseModel):
    notes: str

class WordMasteryUpdate(BaseModel):
    mastery_level: int = Field(ge=1, le=5, description="掌握程度：1-5")
```

### **統計模型**
```python
class PopularWordResponse(BaseModel):
    word: str
    translation: str
    query_count: int
    user_count: int
    trend_direction: str  # "up", "down", "stable"
```

---

## 🎯 **API 端點詳細說明**

### **1. 搜索單字**
```http
GET /words/search?query=test&page=1&page_size=20
Authorization: Bearer <token>
```

**查詢參數**:
- `query`: 搜索關鍵字 (可選)
- `page`: 頁碼 (預設: 1)
- `page_size`: 每頁數量 (預設: 20, 最大: 100)

**回應範例**:
```json
{
  "words": [
    {
      "id": 1,
      "word": "accomplish",
      "translation": "完成、達成",
      "query_count": 5,
      "last_queried": "2025-07-17T10:30:00",
      "user_notes": "商務英語常用",
      "mastery_level": 4,
      "is_favorited": true
    }
  ],
  "total_count": 25,
  "page": 1,
  "page_size": 20
}
```

### **2. 獲取單字詳細資訊**
```http
GET /words/{word_id}
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "id": 1,
  "word": "accomplish",
  "translation": "完成、達成",
  "ex_sentence": "She worked hard to accomplish her goals.",
  "similar_words": ["achieve", "complete", "fulfill"],
  "query_count": 5,
  "query_history": [
    "2025-07-15T09:00:00",
    "2025-07-16T14:30:00",
    "2025-07-17T10:30:00"
  ],
  "user_notes": "商務英語常用，重點掌握",
  "mastery_level": 4,
  "is_favorited": true,
  "first_queried": "2025-07-10T08:00:00",
  "last_queried": "2025-07-17T10:30:00"
}
```

### **3. 更新單字筆記**
```http
PUT /words/{word_id}/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "notes": "這個單字在商務英語中很常用，需要重點掌握。"
}
```

### **4. 更新掌握程度**
```http
PUT /words/{word_id}/mastery
Authorization: Bearer <token>
Content-Type: application/json

{
  "mastery_level": 4
}
```

### **5. 獲取熱門單字**
```http
GET /words/popular?limit=20
```

**回應範例**:
```json
[
  {
    "word": "efficient",
    "translation": "高效的",
    "query_count": 45,
    "user_count": 12,
    "trend_direction": "up"
  },
  {
    "word": "accomplish",
    "translation": "完成、達成",
    "query_count": 38,
    "user_count": 15,
    "trend_direction": "stable"
  }
]
```

---

## 🔄 **智能數據整合機制**

### **多數據源整合**
```python
def search_words(user_id: str, query: str = "") -> Dict:
    # 1. 從 wordhistory.json 獲取查詢記錄
    history_data = load_word_history()
    
    # 2. 從 favorites.json 獲取收藏狀態
    favorites_data = load_favorites()
    
    # 3. 從 word_notes.json 獲取筆記和掌握程度
    notes_data = load_word_notes()
    
    # 4. 智能整合所有資料
    return integrated_word_data
```

### **掌握程度系統**
- **1**: 初學 (剛接觸)
- **2**: 了解 (知道意思)
- **3**: 熟悉 (能理解和識別)
- **4**: 掌握 (能正確使用)
- **5**: 精通 (完全掌握)

### **熱門單字算法**
```python
# 計算熱門度 = 查詢次數 × 用戶數 × 趨勢係數
popularity_score = query_count * user_count * trend_factor

# 趨勢分析：比較最近7天和前7-14天的查詢量
if recent_week > previous_week:
    trend = "up"
elif recent_week < previous_week:
    trend = "down"
else:
    trend = "stable"
```

---

## 🛠️ **核心功能特色**

### **1. 智能搜索**
- ✅ **模糊搜索**: 支援部分匹配
- ✅ **分頁查詢**: 高效處理大量資料
- ✅ **多維排序**: 按查詢時間、頻率等排序
- ✅ **實時統計**: 自動計算查詢次數和收藏狀態

### **2. 個人化管理**
- ✅ **自定義筆記**: 個人學習筆記系統
- ✅ **掌握程度**: 5級掌握程度管理
- ✅ **學習歷程**: 完整的查詢時間軸
- ✅ **智能復習**: 基於遺忘曲線的復習建議

### **3. 社群功能**
- ✅ **熱門統計**: 全平台熱門單字
- ✅ **趨勢分析**: 單字流行度趨勢
- ✅ **使用者統計**: 查詢人數和頻率
- ✅ **學習排行**: 掌握程度分佈

### **4. 數據洞察**
- ✅ **學習統計**: 個人學習進度分析
- ✅ **掌握分佈**: 各程度單字分佈
- ✅ **復習建議**: 智能復習計劃
- ✅ **進度追蹤**: 學習活動時間軸

---

## 📊 **擴展 API 端點**

### **6. 學習統計**
```http
GET /words/stats/learning
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "user_id": "john_doe",
  "learning_stats": {
    "total_words": 150,
    "mastery_distribution": {
      "level_1": 20,
      "level_2": 35,
      "level_3": 45,
      "level_4": 35,
      "level_5": 15
    },
    "notes_count": 80,
    "average_mastery": 2.8,
    "recent_progress": [
      {"date": "2025-07-17", "activity": 8},
      {"date": "2025-07-16", "activity": 12}
    ]
  }
}
```

### **7. 掌握程度分佈**
```http
GET /words/mastery/distribution
Authorization: Bearer <token>
```

### **8. 復習建議**
```http
GET /words/review/needed?mastery_filter=1,2,3
Authorization: Bearer <token>
```

**回應範例**:
```json
{
  "review_needed": 25,
  "words": [
    {
      "id": 5,
      "word": "complex",
      "translation": "複雜的",
      "mastery_level": 2,
      "days_since_query": 8,
      "review_reason": "掌握程度較低",
      "priority": 4
    }
  ],
  "suggestions": {
    "immediate": ["需要立即復習的單字"],
    "this_week": ["本週內復習的單字"],
    "this_month": ["本月內復習的單字"]
  }
}
```

---

## 📈 **學習輔助功能**

### **智能復習系統**
```python
# 復習間隔邏輯
review_intervals = {
    1: 1,    # 初學：每天復習
    2: 3,    # 了解：3天復習
    3: 7,    # 熟悉：一週復習
    4: 14,   # 掌握：兩週復習
    5: 30    # 精通：一個月復習
}
```

### **學習進度追蹤**
- **查詢頻率分析**: 統計學習活躍度
- **掌握程度變化**: 追蹤學習進步
- **遺忘曲線**: 基於時間的復習提醒
- **個性化建議**: 根據學習習慣推薦

### **數據可視化支援**
```json
{
  "mastery_chart": "掌握程度分佈圖",
  "progress_timeline": "學習進度時間軸",
  "review_calendar": "復習日曆",
  "achievement_badges": "學習成就徽章"
}
```

---

## 🔧 **資料結構設計**

### **word_notes.json 格式**
```json
{
  "notes": {
    "user1:accomplish": "商務英語常用，重點掌握",
    "user1:efficient": "形容詞，描述效率"
  },
  "mastery": {
    "user1:accomplish": 4,
    "user1:efficient": 3
  }
}
```

### **資料關聯邏輯**
```python
# 用戶單字資料整合
word_data = {
    "基本資訊": "來自 wordhistory.json",
    "收藏狀態": "來自 favorites.json",
    "例句相似詞": "來自 favorites.json",
    "個人筆記": "來自 word_notes.json",
    "掌握程度": "來自 word_notes.json"
}
```

---

## 🧪 **測試場景設計**

### **基本功能測試**
1. **搜索功能**: 關鍵字搜索、分頁、排序
2. **詳細資訊**: 完整資料展示、歷史記錄
3. **筆記管理**: 添加、更新、刪除筆記
4. **掌握程度**: 1-5級程度更新
5. **熱門統計**: 全平台熱門單字

### **數據整合測試**
- 多數據源一致性驗證
- 收藏狀態同步測試
- 筆記和掌握程度持久化
- 查詢歷史完整性

### **性能測試**
- 大量單字搜索性能
- 分頁查詢效率
- 熱門統計計算速度
- 並發用戶操作

---

## 🚀 **後續優化方向**

### **1. 算法優化**
- 更智能的復習間隔算法
- 個性化學習路徑推薦
- 遺忘曲線預測模型
- 學習效果評估系統

### **2. 功能擴展**
- 單字學習遊戲化
- 社群學習功能
- 學習小組和競賽
- AI 學習助手

### **3. 數據分析**
- 學習行為分析
- 掌握效果預測
- 個性化難度調整
- 學習路徑優化

### **4. 整合能力**
- 語音學習功能
- 圖像識別整合
- 第三方字典 API
- 學習管理系統整合

---

## 🎯 **總結**

這個 Words API 提供了完整的個人化單字管理功能：

✅ **5個核心 API 端點**  
✅ **智能數據整合**  
✅ **個人化筆記系統**  
✅ **掌握程度管理**  
✅ **熱門統計分析**  
✅ **復習建議系統**  
✅ **學習進度追蹤**  
✅ **3個擴展端點**  

通過整合現有的查詢記錄和收藏系統，提供了一個完整的單字學習管理平台，支援從基本查詢到高級學習分析的全方位功能。

---

**文檔版本**: 1.0  
**最後更新**: 2025年7月17日  
**作者**: GitHub Copilot  
**整合狀態**: 已完成並準備測試
