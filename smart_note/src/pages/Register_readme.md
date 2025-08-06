# Login.jsx

# 解釋 import { Link, useNavigate } from 'react-router-dom'
這兩個是 React Router 提供的功能，用來實現前端頁面導覽（SPA 中不會整頁重整）。
- Link: 是用在 畫面上出現的超連結，使用者「點下去」後跳轉頁面。
用來取代 HTML 的 <a> 標籤，讓你在不重整頁面的情況下跳轉頁面。

- useNavigate: 這是一個 hook，讓你可以在 JavaScript 內部執行「跳轉」。
是用在 JS 程式邏輯中主動跳轉，例如：
登入成功後自動跳轉、表單送出後轉頁、登出後導回首頁

# Register.jsx 與 Login.jsx 相同函式功能對照
| 功能/變數               | 說明                                   | 在 Register    | 在 Login    |
| ------------------- | ------------------------------------ | ------------- | ---------- |
| `formData`          | 管理表單欄位（帳號、密碼等）狀態                     | ✅             | ✅          |
| `useState`          | 用於狀態管理（表單欄位、錯誤、密碼可見）                 | ✅             | ✅          |
| `useAuth()`         | 使用 Context 提供的認證功能（login / register） | ✅（`register`） | ✅（`login`） |
| `useNavigate()`     | 登入/註冊成功後跳轉頁面用                        | ✅             | ✅          |
| `handleChange()`    | 表單輸入時即時更新資料、清除錯誤                     | ✅             | ✅          |
| `handleSubmit()`    | 表單送出時執行登入或註冊                         | ✅             | ✅          |
| `loading`           | 提交期間禁止重複操作                           | ✅             | ✅          |
| `error`             | 從 Context 中帶入後端錯誤                    | ✅             | ✅          |
| `clearError()`      | 使用者一旦修改表單，就清掉錯誤訊息                    | ✅             | ✅          |
| `<Link to="..." />` | 提供使用者導向另一個頁面（登入或註冊）                  | ✅             | ✅          |


# e 是什麼？
這裡的 e 是 事件物件（event object），由瀏覽器在觸發事件（如點擊、輸入、送出）時自動傳入的。

# preventDefault() 是事件物件的方法
它的作用是 取消 HTML 元素的預設行為。

# 為什麼需要 e.preventDefault()？
HTML <form> 元素在送出（submit）時會預設 重新載入整個網頁，這在 SPA（單頁應用程式）裡是不需要的。
來防止頁面重新載入，讓我們可以自己控制登入或註冊的邏輯流程（例如用 fetch 或 axios 傳資料給後端）。

# e 與 e.target 差別？
- e: 是事件本身，是一個 JavaScript 事件物件，它裡面有許多屬性與方法。
- e.target: 某個 <"input"> 被使用者輸入時，就會觸發 onChange，此時：
```js
e.target === 那個 input 元素
```

# Register 架構圖：
<Register />
├─ useAuth() 取得 register(), loading, error
├─ useState(): formData + 驗證錯誤 validationErrors
├─ validateForm(): 進行輸入驗證
├─ onChange → 更新 formData 並即時清錯誤
├─ onSubmit
│   └─ 驗證表單
│   └─ 呼叫 register() → 註冊成功後 alert 並 navigate('/login')
