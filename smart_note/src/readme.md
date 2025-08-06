src/
├── components/          ← ✅ 可重用 UI 元件（例如：Button, Navbar, Modal 等）
│   └── Navbar.jsx       ← 導覽列元件，只負責顯示與互動，不處理邏輯
│
├── pages/               ← ✅ 每個 route 對應的頁面元件（畫面邏輯為主）
│   └── Login.jsx        ← 登入頁面，包含表單驗證與登入處理
│   └── Register.jsx     ← 註冊頁面，包含使用者輸入與後端註冊邏輯
│   └── WordHelper.jsx   ← 主功能頁面（查單字、上傳圖片等）
│
├── services/            ← ✅ 負責與後端 API 溝通的封裝邏輯
│   └── authService.js   ← 封裝 login / register / getUserInfo 等 API
│   └── wordService.js   ← 查詢單字 / OCR 圖片等 API 呼叫
│
├── contexts/            ← ✅ 管理全域狀態，例如使用者認證
│   └── AuthContext.jsx  ← 提供 useAuth(), 管理 isAuthenticated, user, error 等
│
├── routes/              ← ✅ 路由設定與守衛元件
│   └── ProtectedRoute.jsx  ← 登入驗證保護元件，用來保護某些頁面
│   └── AppRouter.jsx        ← 可集中管理所有 route 設定（可選擇放）
│
├── hooks/               ← ✅ 自訂 Hooks，讓邏輯更模組化（選用）
│
├── App.jsx              ← ✅ 應用主元件，定義路由與頁面佈局
├── main.jsx             ← ✅ React 進入點，createRoot 並掛載到 DOM
├── index.css / App.css  ← ✅ 全域樣式與主要樣式檔案


# <div className="xxx"> 是做什麼的？
這些 className 是為了給每個 HTML 區塊加上樣式名稱，搭配 CSS 進行設計與排版。

# 介紹 <Router>、<Routes>、<Route>、<Navigate> 功能
前提知識，「單頁應用」SPA（Single Page Application），不會像傳統網頁一樣點連結就會刷新整個頁面，而是 在前端用 JavaScript 控制網址與畫面切換。
- Router: 包住整個應用，讓它可以根據網址切換頁面（必要的容器）
- Routes: 所有路由的集合，裡面放 <Route>
- Route: 定義每一條路由，例如網址 /login 對應的畫面要顯示 <Login />
- Navigate: 程式導向用的元件，例如登入後自動跳轉到 /