# 403 Forbidden 錯誤修復總結

## 🔧 問題診斷

用戶在訪問 `/history/words` 端點時收到 403 Forbidden 錯誤，表示認證或權限問題。

## 🛠️ 修復措施

### 1. 統一 Token 鍵名處理
**修改文件**: `axiosInstance.js`
- **問題**: 不同地方使用不同的 localStorage 鍵名（`token`, `authToken`, `access_token`）
- **解決**: 修改請求攔截器同時檢查所有可能的鍵名
- **代碼**:
```javascript
const token = localStorage.getItem('token') || 
             localStorage.getItem('authToken') || 
             localStorage.getItem('access_token')
```

### 2. 改進歷史數據載入
**修改文件**: `History.jsx`
- **問題**: 直接使用 fetch 而非統一的服務層
- **解決**: 使用 `wordHistoryService.getWordHistory()` 方法
- **好處**: 
  - 統一的錯誤處理
  - 自動的認證頭設置
  - 更好的日誌記錄

### 3. 增強錯誤處理
**修改文件**: `History.jsx`, `axiosInstance.js`
- **401 錯誤**: 自動清除所有 token 並重定向到登入頁
- **403 錯誤**: 顯示權限不足信息，記錄當前 token 狀態
- **其他錯誤**: 提供用戶友好的錯誤信息

### 4. 添加調試工具
**新增文件**: `debugAuth.js`
- **功能**: 
  - 檢查當前所有 token
  - 測試 API 調用
  - 檢查後端健康狀態
  - 設置/清除測試 token

## 🔍 排查步驟

### 1. 檢查 Token 存在性
在瀏覽器控制台運行：
```javascript
console.log({
  token: localStorage.getItem('token'),
  authToken: localStorage.getItem('authToken'),
  access_token: localStorage.getItem('access_token')
})
```

### 2. 檢查 Token 格式
確保 token 是有效的 JWT 格式：
```javascript
const token = localStorage.getItem('token')
if (token) {
  console.log('Token length:', token.length)
  console.log('Token starts with:', token.substring(0, 20))
}
```

### 3. 測試 API 直接調用
```javascript
fetch('http://localhost:8000/history/words?page=1&page_size=10', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
})
.then(response => console.log('Status:', response.status))
.catch(error => console.error('Error:', error))
```

### 4. 檢查後端日誌
查看後端是否有相關的認證錯誤日誌。

## 🎯 可能的根本原因

1. **Token 過期**: JWT token 已超過有效期
2. **Token 格式錯誤**: 不是有效的 JWT 格式
3. **後端認證邏輯問題**: 後端的 JWT 驗證有誤
4. **用戶權限不足**: 用戶沒有訪問歷史記錄的權限
5. **Token 存儲問題**: 前端沒有正確存儲 token

## 🚀 下一步行動

1. **立即檢查**: 確認 localStorage 中是否有有效的 token
2. **驗證後端**: 確認後端的 JWT 認證中間件正常工作
3. **測試登入流程**: 重新登入並檢查 token 是否正確設置
4. **查看網路標籤**: 檢查瀏覽器開發者工具中的網路請求頭

## 📋 驗證清單

- [ ] localStorage 中存在 token
- [ ] token 格式正確（JWT）
- [ ] 後端健康檢查通過
- [ ] 網路請求包含正確的 Authorization 頭
- [ ] 後端認證中間件正常工作
- [ ] 用戶具有適當的權限

如果問題持續，請檢查後端的 JWT 認證配置和用戶權限設置。
