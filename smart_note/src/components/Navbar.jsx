import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()

  const handleLogout = () => {
    if (window.confirm('確定要登出嗎？')) {
      logout()
    }
  }

  // 導航項目配置
  const navItems = [
    { path: '/word-helper', label: '🔍 單字查詢', icon: '🔍' },
    { path: '/wordbooks', label: '📚 單字本', icon: '📚' },
    { path: '/history', label: '📖 學習歷史', icon: '📖' },
    { path: '/favorites', label: '⭐ 收藏', icon: '⭐' }
  ]

  let content
  // 根據使用者是否登入，決定顯示內容
  if (isAuthenticated && user) {
    content = (
      <div className="user-info">
        <span className="user-greeting">
          👋 歡迎，{user.username}
        </span>
        <button onClick={handleLogout} className="logout-btn">
          🚪 登出
        </button>
      </div>
    )
  } else {
    content = (
      <div className="auth-buttons">
        <Link to="/login" className="nav-link">登入</Link>
        <Link to="/register" className="nav-link">註冊</Link>
      </div>
    )
  }

  // ✅ 回傳 HTML 樣板，插入 content
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>🔤 智能單字助手</h1>
      </div>

      <div className="navbar-nav">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="navbar-user">
        {content}
      </div>
    </nav>
  )
}

export default Navbar
