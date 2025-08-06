# Login.jsx

# 解釋 import { Link, useNavigate } from 'react-router-dom'
這兩個是 React Router 提供的功能，用來實現前端頁面導覽（SPA 中不會整頁重整）。
- Link: 是用在 畫面上出現的超連結，使用者「點下去」後跳轉頁面。
用來取代 HTML 的 <a> 標籤，讓你在不重整頁面的情況下跳轉頁面。

- useNavigate: 這是一個 hook，讓你可以在 JavaScript 內部執行「跳轉」。
是用在 JS 程式邏輯中主動跳轉，例如：
登入成功後自動跳轉、表單送出後轉頁、登出後導回首頁


# 每個 hook 與狀態是做什麼的？
| 語法               | 功能                                       |
| ---------------- | ---------------------------------------- |
| `useState`       | 管理「表單輸入」與「是否顯示密碼」                        |
| `useAuth()`      | 取得登入函式 `login()` 以及狀態如 `loading`、`error` |
| `useNavigate()`  | 登入成功後轉跳頁面用                               |
| `handleChange()` | 監聽輸入變化，更新 username/password 狀態                             |
| `handleSubmit()` | 點擊登入時，呼叫登入邏輯 + 導頁                           |

# e.target 是什麼？
它是觸發事件的 DOM 元素（這裡是 "input”，可以在 return 找到）。
可以從中讀出 name, value, type, checked 等資訊。
所以：
e.target.name 會是 "username" 或 "password"
e.target.value 會是使用者輸入的值

# setFormData(...) 是什麼？
是 React 最常見的方式來更新狀態物件中的單一欄位而保留其他欄位不變。
更新狀態物件（包含 username 和 password）：
假設原本狀態是這樣：
```js
formData = { username: 'abc', password: '' }
```
使用者在「password 輸入框」輸入 123，handleChange 就會這樣更新：
```js
formData = { username: 'abc', password: '123' }
```

# e.preventDefault() 是什麼？
阻止表單的預設行為（例如刷新頁面）。


# Login 架構圖：
<Login />
├─ useAuth() 取得 login(), loading, error
├─ useState(): formData 管理輸入值（username/password）
├─ onChange → 更新 formData
├─ onSubmit → 呼叫 login() → 成功後 navigate('/') 跳轉首頁