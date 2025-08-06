# LINE Bot n8n 工作流設定指南

## 📁 檔案說明
- `LINE_Bot_Workflow.json` - n8n 工作流匯入檔案

## 🔧 匯入步驟

### 1. 登入 n8n
- 本地：http://localhost:5679
- 或透過 ngrok：https://4eaa9cda8823.ngrok-free.app
- 帳號：`admin`
- 密碼：`password123`

### 2. 匯入工作流
1. 點擊右上角的 "+" 按鈕
2. 選擇 "Import from file"
3. 上傳 `LINE_Bot_Workflow.json` 檔案
4. 點擊 "Import"

### 3. 設定 LINE Channel Access Token
1. 在工作流中找到 "Reply to LINE" 節點
2. 點擊該節點進入編輯
3. 在 Headers 部分找到 "Authorization"
4. 將 `YOUR_CHANNEL_ACCESS_TOKEN` 替換為您的實際 Token
   ```
   Bearer {您的Channel Access Token}
   ```

## 🔗 LINE Developers Console 設定

### 1. 設定 Webhook URL
在 LINE Developers Console 中設定：
```
https://4eaa9cda8823.ngrok-free.app/webhook/line
```

### 2. 需要的資訊
- **Channel Secret**: 用於驗證 Webhook
- **Channel Access Token**: 用於發送回覆訊息

## 🧪 測試方法

### 1. 啟動工作流
1. 在 n8n 中打開工作流
2. 點擊右上角的 "Active" 開關啟動工作流

### 2. 獲取 Webhook URL
工作流啟動後，點擊 "LINE Webhook" 節點會顯示：
```
https://4eaa9cda8823.ngrok-free.app/webhook/line
```

### 3. 測試訊息
機器人會回應以下類型的訊息：
- `你好` 或 `hello` → 問候回應
- `時間` → 顯示當前時間
- `天氣` → 說明功能
- `功能` 或 `help` → 顯示可用功能
- 其他訊息 → 回應您說的內容

## 🏗️ 工作流結構

```
LINE Webhook (觸發器)
    ↓
Is Message Event (判斷是否為訊息事件)
    ↓ (Yes)                    ↓ (No)
Extract Message Info    →    Ignore Non-Message
    ↓
Process Message (處理邏輯)
    ↓
Reply to LINE (發送回覆)
    ↓
Respond to Webhook (回應成功)
```

## 🔧 自訂回應邏輯

在 "Process Message" 節點中，您可以修改 JavaScript 程式碼來：
- 新增更多關鍵字回應
- 整合您的後端 API (http://localhost:8000)
- 連接資料庫查詢
- 加入 AI 回應（使用您的 GROQ API）

## 📞 與後端 API 整合範例

在 "Process Message" 節點中可以加入：

```javascript
// 呼叫您的後端 API
const backendResponse = await fetch('http://backend:8000/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: userMessage,
    userId: userId
  })
});

const aiResponse = await backendResponse.json();
replyMessage = aiResponse.response;
```

## 🐛 偵錯提示

1. **檢查 ngrok 隧道**：確保 ngrok 正在運行
2. **檢查 Token**：確保 Channel Access Token 正確
3. **查看執行記錄**：在 n8n 中查看工作流執行歷史
4. **LINE Webhook 設定**：確保 Webhook URL 正確且已啟用

## 🔄 重新啟動服務

如果需要重新啟動：
```bash
# 重啟 Docker 服務
docker-compose restart

# 重新啟動 ngrok
ngrok http 5679
```

記得更新 LINE Developers Console 中的 Webhook URL！
