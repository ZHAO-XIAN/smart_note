# LINE Bot 設置完整指南

## 🚀 快速設置檢查清單

### ✅ 已完成的基礎設施
- [x] Docker 環境運行中
- [x] Backend API 正常 (http://localhost:8000)
- [x] Frontend 正常 (http://localhost:3000)
- [x] n8n 正常 (http://localhost:5679)
- [x] ngrok 隧道活躍 (https://4eaa9cda8823.ngrok-free.app)
- [x] 翻譯 API 端點測試通過
- [x] 每日單字 API 端點測試通過

### 🔧 需要完成的步驟

#### 1. n8n 工作流激活
1. **開啟 n8n 管理界面**
   ```
   http://localhost:5679
   帳號: admin
   密碼: password123
   ```

2. **導入測試工作流（建議先做）**
   - 檔案: `Simple_Test_Webhook.json`
   - 激活工作流
   - 運行: `python test_simple_webhook.py`

3. **導入完整英文學習 Bot**
   - 檔案: `English_Learning_Bot.json`
   - 配置 LINE Channel Access Token
   - 激活工作流

#### 2. LINE Developers Console 設置

1. **創建 LINE Channel**
   - 前往: https://developers.line.biz/console/
   - 創建新的 Provider（如果沒有）
   - 創建 Messaging API Channel

2. **獲取憑證**
   - Channel Access Token (長期)
   - Channel Secret

3. **設置 Webhook**
   ```
   Webhook URL: https://4eaa9cda8823.ngrok-free.app/webhook/line-bot
   ```

4. **權限設置**
   - 啟用 "Use webhooks"
   - 啟用 "Allow bot to join group chats"
   - 停用 "Auto-reply messages"
   - 停用 "Greeting messages"

#### 3. n8n 工作流配置

需要在以下節點中設置 Channel Access Token：
- "Send Reminder to LINE" 節點
- "Reply Translation" 節點  
- "Reply Command" 節點

將所有 `YOUR_CHANNEL_ACCESS_TOKEN` 替換為實際的 token。

#### 4. 用戶 ID 配置

在 "Prepare Reminder Message" 節點中設置實際的用戶 ID：
```javascript
const userIds = [
  "實際的LINE用戶ID1",
  "實際的LINE用戶ID2"
];
```

### 🧪 測試步驟

1. **基礎 Webhook 測試**
   ```bash
   python test_simple_webhook.py
   ```

2. **LINE Bot Webhook 測試**
   ```bash
   python test_line_webhook.py
   ```

3. **完整功能測試**
   - 添加 LINE Bot 為好友
   - 發送文字訊息測試翻譯
   - 確認定時提醒功能

### 📱 LINE Bot 功能

#### 自動提醒
- 每天 8:00、12:00、17:00 自動發送學習提醒
- 包含快速回復按鈕和學習連結

#### 互動功能
- **文字翻譯**: 發送任何英文/中文單字或句子
- **特殊指令**:
  - "今日單字" - 獲取推薦單字
  - "單字測驗" - 參加小測驗
  - "學習進度" - 查看學習統計
- **圖片識別**: 發送圖片進行 OCR 和翻譯（預留功能）

#### API 端點
- `POST /api/translate` - 翻譯服務
- `GET /api/daily-words` - 每日推薦單字

### 🔍 故障排除

#### Webhook 404 錯誤
```
"The requested webhook is not registered"
```
**解決方案**: 確認 n8n 工作流已激活

#### 認證錯誤
```
401 Unauthorized
```
**解決方案**: 檢查 LINE Channel Access Token 設置

#### ngrok 隧道問題
```bash
# 重新啟動 ngrok
ngrok http 5679
```

### 📞 技術支援資源

- **n8n 文檔**: https://docs.n8n.io/
- **LINE Bot SDK**: https://developers.line.biz/
- **ngrok 文檔**: https://ngrok.com/docs

---

## 🎯 下一步行動計劃

1. ✅ 導入 `Simple_Test_Webhook.json` 並測試
2. 🔄 設置 LINE Channel 並獲取 Access Token  
3. 🔄 導入並配置完整的英文學習 Bot
4. 🔄 測試所有功能
5. 🚀 正式啟用 LINE Bot 服務
