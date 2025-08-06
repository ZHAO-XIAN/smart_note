// components/common/ErrorBoundary.jsx
import React from 'react'
import { Result, Button, Alert, Space } from 'antd'
import { ExceptionOutlined, ReloadOutlined, HomeOutlined } from '@ant-design/icons'

/**
 * 🛡️ 錯誤邊界組件
 * 捕獲並處理 React 組件樹中的 JavaScript 錯誤
 */

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null 
    }
  }

  static getDerivedStateFromError(error) {
    // 更新 state 使下一次渲染能夠顯示降級後的 UI
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // 你同樣可以將錯誤日誌上報給服務器
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    })

    // 這裡可以將錯誤發送到監控服務
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    })
  }

  render() {
    if (this.state.hasError) {
      // 自定義錯誤 UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.state.errorInfo, this.handleRetry)
      }

      // 開發環境顯示詳細錯誤信息
      const isDevelopment = process.env.NODE_ENV === 'development'

      return (
        <div style={{ padding: '20px', minHeight: '400px' }}>
          <Result
            status="error"
            icon={<ExceptionOutlined />}
            title="頁面出現錯誤"
            subTitle="抱歉，頁面發生了意外錯誤。請嘗試刷新頁面或返回首頁。"
            extra={
              <Space>
                <Button 
                  type="primary" 
                  icon={<ReloadOutlined />}
                  onClick={this.handleReload}
                >
                  刷新頁面
                </Button>
                <Button 
                  icon={<HomeOutlined />}
                  onClick={this.handleGoHome}
                >
                  返回首頁
                </Button>
                {this.props.showRetry && (
                  <Button onClick={this.handleRetry}>
                    重試
                  </Button>
                )}
              </Space>
            }
          />

          {/* 開發環境顯示錯誤詳情 */}
          {isDevelopment && this.state.error && (
            <div style={{ marginTop: '20px' }}>
              <Alert
                message="錯誤詳情 (僅開發環境顯示)"
                description={
                  <div>
                    <div style={{ marginBottom: '10px' }}>
                      <strong>錯誤訊息:</strong> {this.state.error.toString()}
                    </div>
                    <div>
                      <strong>錯誤堆棧:</strong>
                      <pre style={{ 
                        marginTop: '8px', 
                        padding: '8px', 
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        fontSize: '12px',
                        overflow: 'auto',
                        maxHeight: '200px'
                      }}>
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  </div>
                }
                type="error"
                showIcon
                closable
              />
            </div>
          )}
        </div>
      )
    }

    return this.props.children
  }
}

// 函數式錯誤邊界組件 (使用 react-error-boundary 庫的模式)
export const FunctionalErrorBoundary = ({ 
  children, 
  fallback: Fallback,
  onError 
}) => {
  return (
    <ErrorBoundary 
      onError={onError}
      fallback={Fallback}
    >
      {children}
    </ErrorBoundary>
  )
}

// 簡單的錯誤顯示組件
export const SimpleErrorFallback = ({ error, resetError }) => (
  <Result
    status="error"
    title="出現錯誤"
    subTitle={error?.message || "頁面發生意外錯誤"}
    extra={
      <Button type="primary" onClick={resetError}>
        重試
      </Button>
    }
  />
)

// 頁面級錯誤邊界
export const PageErrorBoundary = ({ children }) => (
  <ErrorBoundary showRetry={true}>
    {children}
  </ErrorBoundary>
)

// 組件級錯誤邊界
export const ComponentErrorBoundary = ({ children, title = "組件加載失敗" }) => (
  <ErrorBoundary 
    fallback={(error, errorInfo, retry) => (
      <Alert
        message={title}
        description="組件發生錯誤，請嘗試重新加載"
        type="error"
        showIcon
        action={
          <Button size="small" onClick={retry}>
            重試
          </Button>
        }
        style={{ margin: '16px 0' }}
      />
    )}
  >
    {children}
  </ErrorBoundary>
)

export default ErrorBoundary
