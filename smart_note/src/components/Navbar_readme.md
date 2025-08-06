# <div className="xxx"> 是做什麼的？
這些 className 是為了給每個 HTML 區塊加上樣式名稱，搭配 CSS 進行設計與排版。
- navbar-brand: 網站的左上角品牌名稱，例如 LOGO
- navbar-user: 導覽列右側區塊，用來放登入/註冊或用戶資訊
- user-info: 顯示使用者名稱與登出按鈕
- auth-buttons: 顯示「登入 / 註冊」按鈕

# Navbar.jsx 功能，主要是由根據useAuth 狀態去顯示網頁上 上方按鈕為 （歡迎、登出） 或是（登入、註冊）


<Navbar />
├─ 使用 useAuth() 取得 Context 中的狀態與函式
│   ├─ isAuthenticated: 是否登入
│   ├─ user: 用戶資訊（含 username）
│   └─ logout(): 登出函式（來自 AuthProvider）
│
├─ handleLogout()
│   └─ 使用 window.confirm() 確認是否登出
│   └─ 呼叫 logout() → 清除登入狀態與 token
│
├─ 動態內容渲染 content：
│   ├─ 若登入（isAuthenticated && user）
│   │   └─ 顯示 👋 歡迎 + username & 登出按鈕
│   └─ 若未登入
│       └─ 顯示登入 / 註冊連結（<a href="/login">）
│
└─ 回傳 <nav> HTML
    ├─ 左側 LOGO/標題 🔤 智能單字助手
    └─ 右側按鈕顯示區（由 content 動態決定）
