import backendApi from './axiosInstance'

class AuthService {
    // 用戶註冊
  async register(userData) {
    const res = await backendApi.post('/api/register', userData)
    return res.data
  }
    // 用戶登入
  async login(credentials) {
    const res = await backendApi.post('/api/login', credentials)
    const { access_token } = res.data

    // 存儲 token
    localStorage.setItem('authToken', access_token)
    // 獲取用戶資訊
    const userRes = await backendApi.get('/api/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    })
    // 存儲用戶資訊
    localStorage.setItem('user', JSON.stringify(userRes.data))

    return { token: access_token, user: userRes.data }
  }
    // 用戶登出
  logout() {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  }
    // 檢查是否已登入
  isAuthenticated() {
    return !!localStorage.getItem('authToken')
  }
    // 獲取當前用戶
  getCurrentUser() {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  }
    // 獲取用戶資訊
  async getUserInfo() {
    const res = await backendApi.get('/api/me', {
      headers: { Authorization: `Bearer ${this.getToken()}` },
    })
    return res.data
  }
    // 獲取 token
  getToken() {
    return localStorage.getItem('authToken')
  }
}

export default new AuthService()
