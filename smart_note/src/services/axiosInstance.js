// services/axiosInstance.js
import axios from 'axios'

// 🔧 升級後的 API 基礎配置
const Backend_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

const backendApi = axios.create({
  baseURL: Backend_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10秒超時
})

// 🔧 請求攔截器 - 自動添加認證 token
backendApi.interceptors.request.use(
  (config) => {
    // 嘗試從多個可能的鍵獲取 token
    const token = localStorage.getItem('token') || 
                 localStorage.getItem('authToken') || 
                 localStorage.getItem('access_token')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 添加時間戳防止緩存
    if (config.method === 'get') {
      config.params = { ...config.params, _t: Date.now() }
    }
    
    console.log(`🚀 API 請求: ${config.method?.toUpperCase()} ${config.url}`, {
      hasToken: !!token,
      headers: config.headers
    })
    return config
  },
  (error) => {
    console.error('❌ 請求配置錯誤:', error)
    return Promise.reject(error)
  }
)

// 🔧 響應攔截器 - 統一錯誤處理
backendApi.interceptors.response.use(
  (response) => {
    console.log(`✅ API 響應成功: ${response.config.method?.toUpperCase()} ${response.config.url}`)
    return response
  },
  (error) => {
    const { response } = error
    
    // 統一錯誤處理
    if (response?.status === 401) {
      // Token 過期或無效，清除所有可能的 token
      console.warn('🔐 認證失敗，清除本地存儲')
      localStorage.removeItem('token')
      localStorage.removeItem('authToken')
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      // 重新導向到登入頁面
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    } else if (response?.status === 403) {
      console.warn('🚫 權限不足，可能需要重新登入')
      // 對於 403 錯誤，也可以考慮清除 token
      console.log('當前 token:', {
        token: localStorage.getItem('token'),
        authToken: localStorage.getItem('authToken'),
        access_token: localStorage.getItem('access_token')
      })
    } else if (response?.status >= 500) {
      console.error('🔥 服務器錯誤:', response?.status)
    } else if (response?.status === 404) {
      console.warn('🔍 資源未找到:', response?.config?.url)
    }
    
    console.error(`❌ API 請求失敗: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: response?.status,
      message: response?.data?.detail || error.message
    })
    
    return Promise.reject(error)
  }
)

// 🔧 API 健康檢查
export const checkApiHealth = async () => {
  try {
    const response = await backendApi.get('/')
    console.log('💚 後端 API 連接正常:', response.data)
    return true
  } catch (error) {
    console.error('💔 後端 API 連接失敗:', error.message)
    return false
  }
}

export default backendApi
