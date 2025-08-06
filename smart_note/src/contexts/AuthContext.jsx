import React, { createContext, useContext, useReducer, useEffect } from 'react'
import authService from '../services/authService'

// 認證狀態的初始值
const initialState = {
  isAuthenticated: false,
  user: null,
  loading: true,
  error: null
}

// 認證動作類型
const AuthActions = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  SET_LOADING: 'SET_LOADING',
  CLEAR_ERROR: 'CLEAR_ERROR'
}

// 認證 reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AuthActions.LOGIN_START:
    case AuthActions.REGISTER_START:
      return {
        ...state,
        loading: true,
        error: null
      }
    case AuthActions.LOGIN_SUCCESS:
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        loading: false,
        error: null
      }
    case AuthActions.LOGIN_FAILURE:
    case AuthActions.REGISTER_FAILURE:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        loading: false,
        error: action.payload
      }
    case AuthActions.REGISTER_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null
      }
    case AuthActions.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        loading: false,
        error: null
      }
    case AuthActions.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      }
    case AuthActions.CLEAR_ERROR:
      return {
        ...state,
        error: null
      }
    default:
      return state
  }
}

// 建立認證上下文
const AuthContext = createContext()

// 認證提供者組件
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // 檢查用戶是否已登入
  useEffect(() => {
    const checkAuth = async () => {
      try {
          // 先檢查本地是否有 token
        if (authService.isAuthenticated()) {
          // 有 token 嘗試拿本地 user
          const user = authService.getCurrentUser()
          if (user) {
            dispatch({
              type: AuthActions.LOGIN_SUCCESS,
              payload: { user }
            })
          } else {
            // 如果沒拿到，去後端拿一次
            const userInfo = await authService.getUserInfo()
            dispatch({
              type: AuthActions.LOGIN_SUCCESS,
              payload: { user: userInfo }
            })
          }
        }
      } catch (error) {
        // 失敗時清除 token 並發送 LOGOUT
        authService.logout()
        dispatch({ type: AuthActions.LOGOUT })
      } finally {
        // 不管成功失敗，取消 loading 狀態
        dispatch({ type: AuthActions.SET_LOADING, payload: false })
      }
    }
    checkAuth()
  }, [])

  // 登入函數
  const login = async (credentials) => {
    // 發送登入請求
    dispatch({ type: AuthActions.LOGIN_START })
    try {
      // 等待登入 api 回傳結果
      const result = await authService.login(credentials)
      // 成功後把用戶資料存到 Context 狀態裡
      dispatch({
        type: AuthActions.LOGIN_SUCCESS,
        payload: result
      })
      return result
    } catch (error) {
      // 若失敗，發送失敗動作，並丟錯誤
      dispatch({
        type: AuthActions.LOGIN_FAILURE,
        payload: error.message
      })
      throw error
    }
  }

  // 註冊函數
  const register = async (userData) => {
    // 發送註冊請求
    dispatch({ type: AuthActions.REGISTER_START })
    try {
      // 等待註冊 api 回傳結果
      const result = await authService.register(userData)
      dispatch({ type: AuthActions.REGISTER_SUCCESS })
      return result
    } catch (error) {
      // 若失敗，發送失敗動作，並丟錯誤
      dispatch({
        type: AuthActions.REGISTER_FAILURE,
        payload: error.message
      })
      throw error
    }
  }

  // 登出函數
  const logout = () => {
    // 清除本地存儲的 token 和用戶資料
    authService.logout()
    dispatch({ type: AuthActions.LOGOUT })
  }

  // 清除錯誤
  const clearError = () => {
    // 清除錯誤狀態
    dispatch({ type: AuthActions.CLEAR_ERROR })
  }

  const value = {
    ...state,
    login,
    register,
    logout,
    clearError
  }

  // 把 value 裡的狀態與函式通通提供給子組件使用，讓任何子組件用 useContext(AuthContext) 或 useAuth() 取得狀態和操作函式。
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// 使用認證上下文的 hook
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
