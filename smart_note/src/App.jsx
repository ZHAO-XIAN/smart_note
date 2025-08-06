import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, App as AntdApp } from 'antd'
import { AuthProvider } from './contexts/AuthContext'
import { WordProvider } from './contexts/WordContext'
import { UserStatsProvider } from './contexts/UserStatsContext'
import { antdTheme } from './config/theme'
import ProtectedRoute from './routes/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import WordHelper from './pages/WordHelper'
import WordBooks from './pages/WordBooks'
import WordBookDetail from './pages/WordBookDetail'
import History from './pages/History'
import Favorites from './pages/Favorites'
import './App.css'

function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <AntdApp>
        <AuthProvider>
          <WordProvider>
            <UserStatsProvider>
              <Router>
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                  <Routes>
                    {/* 公開路由 */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* 受保護的路由 */}
                    <Route 
                      path="/" 
                      element={
                        <ProtectedRoute>
                          <WordHelper />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/word-helper" 
                      element={
                        <ProtectedRoute>
                          <WordHelper />
                        </ProtectedRoute>
                      } 
                    />

                    <Route 
                      path="/wordbooks" 
                      element={
                        <ProtectedRoute>
                          <WordBooks />
                        </ProtectedRoute>
                      } 
                    />

                    <Route 
                      path="/wordbooks/:id" 
                      element={
                        <ProtectedRoute>
                          <WordBookDetail />
                        </ProtectedRoute>
                      } 
                    />

                    <Route 
                      path="/history" 
                      element={
                        <ProtectedRoute>
                          <History />
                        </ProtectedRoute>
                      } 
                    />

                    <Route 
                      path="/favorites" 
                      element={
                        <ProtectedRoute>
                          <Favorites />
                        </ProtectedRoute>
                      } 
                    />

                    {/* 默認重定向到首頁 */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
              </div>
            </Router>
          </UserStatsProvider>
        </WordProvider>
      </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  )
}

export default App
