# 全部網站都需要的狀態
例如：
- 使用者登入資訊
- 主題模式（淺色 / 深色）
- 語言設定
- 購物車內容
- Token / 權限資訊

context 功能：
- 這個檔案負責管理用戶的認證狀態（例如：登入了沒、使用者資料是什麼、是否正在載入、是否有錯誤）
- 根據使用者的行為（登入、登出、註冊等）呼叫 authService API，取得或修改用戶資料
- 自動在頁面重新整理時，檢查用戶是否已登入並嘗試取得用戶資料
- 把這些狀態和操作封裝成一個全局的 Context，讓其他元件方便取用

# hook 是什麼？
React 的函式元件是沒有「自己的記憶體」的，要記住狀態，就必須透過 Hook！
常見的 hook:
- useState: 狀態管理（記錄變數
- userEffect: 副作用處理（如載入資料）
- useReducer: 更複雜的狀態管理（像 Redux）Redux 結構：（action -> reducer -> state）
- useContext: 使用 context 提供的資料

# 拆解 import React, { createContext, useContext, useReducer, useEffect } from 'react'
- createContext: 建立一個「全域資料中心」，讓所有子元件都能共享資料（類似全站變數）
- useContext: 讓元件可以「取用 context 中的資料」
- createContext: 「創造一個大家都可以用的全域變數區」的工具。
- useReducer: 用 reducer 來控制複雜的狀態（比 useState 更靈活）
- useEffect: 用來執行副作用邏輯，例如初次載入、監聽變化、清除資源等
- useState: 「幫你記住資料」用的，例如一個數字、字串、布林值。


# useEffect 寫法：
useEffect 是指只要執行 useEffect 上一層的函式時，useEffect 就會自動執行{}內的函式
| 寫法                          | 何時會執行                   |
| --------------------------- | ----------------------- |
| `useEffect(() => { })`      | 每次渲染都會執行（不常用）           |
| `useEffect(() => { }, [])`  | **只會執行一次**（在元件掛載時）      |
| `useEffect(() => { }, [x])` | 每次 `x` 變動時會執行（像是監聽變數變化） |


# useAuth() 會讀取由 AuthProvider 提供的全域登入狀態。 回傳 一個物件（vaule） 結果：
```json
{
  isAuthenticated: Boolean, // 是否登入
  user: Object | null,      // 使用者資訊
  loading: Boolean,         // 是否還在載入中
  error: String | null,     // 錯誤訊息
  login: Function,          // 登入函式
  register: Function,       // 註冊函式
  logout: Function,         // 登出函式
  clearError: Function      // 清除錯誤函式
}

```

# 架構圖
<AuthProvider>
├─ useReducer 管理狀態
│   └─ state: isAuthenticated, user, loading, error
│   └─ dispatch(): 負責觸發登入成功、失敗、註冊、登出等狀態更新
├─ useEffect：載入時從 localStorage 檢查是否已登入 → 自動 dispatch login 成功
├─ 提供 Context → <useAuth()> 在 Login / Register 中使用
│
│
├─ login(credentials)
│   └─ 呼叫 authService.login() → 傳送 POST /login 到後端
│   └─ 儲存 token 到 localStorage
│   └─ 呼叫 GET /me 取得用戶資料
│   └─ dispatch LOGIN_SUCCESS
│
├─ register(userData)
│   └─ 呼叫 authService.register() → 傳送 POST /register 到後端
│   └─ dispatch REGISTER_SUCCESS
│
└─ logout()
    └─ 清除 localStorage → dispatch LOGOUT
