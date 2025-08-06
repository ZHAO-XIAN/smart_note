# children 是什麼？
children：表示被包起來的頁面元件，（可以在 App.jsx 看到）
```jsx
<ProtectedRoute>
    <WordHelper />
</ProtectedRoute>
```
# useLocation 是什麼？
useLocation 是 React Router 提供的 Hook，它可以讓你：
取得目前瀏覽器網址的路由資訊，包含：
- pathname: 現在的路由路徑，例如 /login
- search: 查詢字串，例如 ?keyword=apple
- hash: hash 片段，例如 #section1
- state: 前一頁傳遞過來的自定義資料

# search 是什麼？
它是網址中 ? 開頭的部分，用來傳參數給前端網頁。
例如： https://example.com/search?keyword=apple&page=2
search 就是：?keyword=apple&page=2
功能：可以透過它來傳資料，例如搜尋關鍵字、分頁編號等等。


# hash 是什麼？
它是網址中 # 開頭的部分，用來在同一頁中定位某個區塊。
例如： https://example.com/docs#section2
hash 是：#section2
功能：它不會讓頁面重新載入，只是讓畫面滾動到某個特定位置

# ProtectedRoute.jsx 功能：
讓你知道目前使用者在哪個頁面上，並可以在跳轉時攜帶或取得路由狀態資料。
它的主要目的是保護某些頁面（例如 WordHelper），只有「已登入」的使用者才能進入，否則會自動導向登入頁面。



# ProtectedRoute 架構圖：
<ProtectedRoute>
├── 使用 useAuth() 取得登入狀態與是否 loading
├── 如果 loading 中 → 顯示「驗證中」
├── 如果未登入 → <Navigate> 導向 /login
│   └── 傳入當前路徑，用於登入後返回
└── 如果已登入 → 顯示子元件（children）
