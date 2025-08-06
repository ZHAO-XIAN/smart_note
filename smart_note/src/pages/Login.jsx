import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Auth.css'

const Login = () => {
    // 建立狀態與 hook
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const { login, loading, error, clearError } = useAuth()
  const navigate = useNavigate()

  // 處理表單輸入變更
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // 清除錯誤訊息
    if (error) {
      clearError()
    }
  }

  // 處理表單提交
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(formData)
      navigate('/') // 登入成功後導向首頁
    } catch (error) {
      // 錯誤已經在 AuthContext 中處理
    }
  }

  // 頁面渲染
  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>🔐 用戶登入</h2>
          <p>歡迎回到智能單字助手</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">用戶名</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="請輸入用戶名"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">密碼</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="請輸入密碼"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ?  '👁️' : '🙈'}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || !formData.username || !formData.password}
          >
            {loading ? '登入中...' : '🚀 登入'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            還沒有帳號？ 
            <Link to="/register" className="auth-link">
              立即註冊
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
