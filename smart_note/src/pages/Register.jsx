import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Auth.css'



const Register = () => {
    // 建立狀態與 hook
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [validationErrors, setValidationErrors] = useState({})
  const { register, loading, error, clearError } = useAuth()
  const navigate = useNavigate()

    // 驗證表單資料
  const validateForm = () => {
    const errors = {}

    // 用戶名驗證
    if (!formData.username.trim()) {
      errors.username = '用戶名不能為空'
    } else if (formData.username.length < 3) {
      errors.username = '用戶名至少需要3個字符'
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      errors.username = '用戶名只能包含字母、數字和下劃線'
    }

    // 郵箱驗證
    if (!formData.email.trim()) {
      errors.email = '郵箱不能為空'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = '請輸入有效的郵箱地址'
    }

    // 密碼驗證
    if (!formData.password) {
      errors.password = '密碼不能為空'
    } else if (formData.password.length < 6) {
      errors.password = '密碼至少需要6個字符'
    }

    // 確認密碼驗證
    if (!formData.confirmPassword) {
      errors.confirmPassword = '請確認密碼'
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = '兩次輸入的密碼不一致'
    }

    return errors
  }

    // 更新欄位資料並清除錯誤
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // 清除對應的驗證錯誤
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
    
    // 清除API錯誤
    if (error) {
      clearError()
    }
  }

    // 處理表單提交
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // 表單驗證
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password
      })
      
      // 註冊成功，顯示成功訊息並導向登入頁面
      alert('註冊成功！請使用您的帳號登入。')
      navigate('/login')
    } catch (error) {
      // 錯誤已經在 AuthContext 中處理
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>📝 用戶註冊</h2>
          <p>加入智能單字助手，開始您的學習之旅</p>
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
              placeholder="請輸入用戶名（3-20字符）"
              required
              disabled={loading}
            />
            {validationErrors.username && (
              <span className="field-error">{validationErrors.username}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">郵箱</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="請輸入有效的郵箱地址"
              required
              disabled={loading}
            />
            {validationErrors.email && (
              <span className="field-error">{validationErrors.email}</span>
            )}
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
                placeholder="請輸入密碼（至少6個字符）"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {validationErrors.password && (
              <span className="field-error">{validationErrors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">確認密碼</label>
            <div className="password-input">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="請再次輸入密碼"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {validationErrors.confirmPassword && (
              <span className="field-error">{validationErrors.confirmPassword}</span>
            )}
          </div>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            {loading ? '註冊中...' : '🎉 註冊'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            已有帳號？ 
            <Link to="/login" className="auth-link">
              立即登入
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
