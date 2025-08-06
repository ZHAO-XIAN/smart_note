// components/common/LoadingSpinner.jsx
import React from 'react'
import { Spin, Space } from 'antd'
import { LoadingOutlined } from '@ant-design/icons'

/**
 * 🔄 加載動畫組件
 * 提供統一的加載狀態顯示
 */

const LoadingSpinner = ({ 
  size = 'default', 
  tip = '加載中...', 
  spinning = true,
  style = {},
  children = null,
  indicator = null
}) => {
  // 自定義加載圖標
  const customIndicator = indicator || (
    <LoadingOutlined 
      style={{ 
        fontSize: size === 'large' ? 32 : size === 'small' ? 16 : 24,
        color: '#1890ff'
      }} 
      spin 
    />
  )

  // 如果有子組件，作為包裝器使用
  if (children) {
    return (
      <Spin 
        spinning={spinning} 
        tip={tip} 
        size={size}
        indicator={customIndicator}
        style={style}
      >
        {children}
      </Spin>
    )
  }

  // 獨立的加載組件
  return (
    <div 
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px',
        ...style
      }}
    >
      <Space direction="vertical" align="center" size="large">
        <Spin 
          size={size} 
          indicator={customIndicator}
        />
        {tip && (
          <div style={{ 
            color: '#8c8c8c', 
            fontSize: '14px',
            marginTop: '8px'
          }}>
            {tip}
          </div>
        )}
      </Space>
    </div>
  )
}

// 預定義的加載組件變體
export const PageLoading = ({ tip = '頁面加載中...' }) => (
  <LoadingSpinner 
    size="large" 
    tip={tip}
    style={{ minHeight: '400px' }}
  />
)

export const CardLoading = ({ tip = '數據加載中...' }) => (
  <LoadingSpinner 
    size="default" 
    tip={tip}
    style={{ minHeight: '150px' }}
  />
)

export const ButtonLoading = ({ tip = '處理中...' }) => (
  <LoadingSpinner 
    size="small" 
    tip={tip}
    style={{ minHeight: '60px' }}
  />
)

export const InlineLoading = () => (
  <Spin 
    size="small" 
    indicator={<LoadingOutlined style={{ fontSize: 14 }} spin />}
  />
)

export default LoadingSpinner
