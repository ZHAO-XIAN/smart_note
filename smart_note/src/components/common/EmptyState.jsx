// components/common/EmptyState.jsx
import React from 'react'
import { Empty, Button, Space, Typography } from 'antd'
import { 
  FileSearchOutlined,
  BookOutlined,
  HistoryOutlined,
  StarOutlined,
  SearchOutlined,
  PlusOutlined,
  ReloadOutlined,
  InboxOutlined
} from '@ant-design/icons'

const { Text, Title } = Typography

/**
 * 📭 空狀態組件
 * 提供統一的空狀態展示，包含不同場景的空狀態樣式
 */

const EmptyState = ({
  type = 'default',
  title,
  description,
  image,
  action,
  size = 'default',
  style = {},
  className = '',
  ...props
}) => {
  // 預定義的空狀態配置
  const emptyConfigs = {
    default: {
      image: <InboxOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '暫無數據',
      description: '當前沒有任何數據'
    },
    search: {
      image: <FileSearchOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '未找到相關結果',
      description: '請嘗試其他關鍵字或調整搜索條件'
    },
    wordbooks: {
      image: <BookOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '還沒有單字本',
      description: '創建您的第一個單字本，開始學習之旅',
      action: {
        text: '創建單字本',
        icon: <PlusOutlined />,
        type: 'primary'
      }
    },
    history: {
      image: <HistoryOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '沒有學習記錄',
      description: '開始查詢單字，建立您的學習歷史'
    },
    favorites: {
      image: <StarOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '還沒有收藏',
      description: '收藏您喜歡的單字，方便日後復習'
    },
    words: {
      image: <SearchOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />,
      title: '單字本為空',
      description: '添加單字到您的單字本中',
      action: {
        text: '添加單字',
        icon: <PlusOutlined />,
        type: 'primary'
      }
    },
    error: {
      image: <ReloadOutlined style={{ fontSize: '64px', color: '#ff4d4f' }} />,
      title: '加載失敗',
      description: '數據加載出現問題，請重試',
      action: {
        text: '重新加載',
        icon: <ReloadOutlined />,
        type: 'primary'
      }
    },
    network: {
      image: <ReloadOutlined style={{ fontSize: '64px', color: '#faad14' }} />,
      title: '網絡連接異常',
      description: '請檢查網絡連接後重試',
      action: {
        text: '重試',
        icon: <ReloadOutlined />,
        type: 'primary'
      }
    }
  }

  // 獲取配置
  const config = emptyConfigs[type] || emptyConfigs.default

  // 合併配置
  const finalTitle = title || config.title
  const finalDescription = description || config.description
  const finalImage = image || config.image
  const finalAction = action || config.action

  // 根據大小調整樣式
  const sizeStyles = {
    small: {
      container: { padding: '24px 16px' },
      image: { fontSize: '48px' },
      title: { fontSize: '16px', marginBottom: '8px' },
      description: { fontSize: '12px' }
    },
    default: {
      container: { padding: '48px 24px' },
      image: { fontSize: '64px' },
      title: { fontSize: '18px', marginBottom: '12px' },
      description: { fontSize: '14px' }
    },
    large: {
      container: { padding: '64px 32px' },
      image: { fontSize: '80px' },
      title: { fontSize: '20px', marginBottom: '16px' },
      description: { fontSize: '16px' }
    }
  }

  const currentSize = sizeStyles[size] || sizeStyles.default

  // 渲染自定義圖片
  const renderImage = () => {
    if (React.isValidElement(finalImage)) {
      return React.cloneElement(finalImage, {
        style: {
          ...finalImage.props.style,
          fontSize: currentSize.image.fontSize
        }
      })
    }
    return finalImage
  }

  // 渲染操作按鈕
  const renderAction = () => {
    if (!finalAction) return null

    if (React.isValidElement(finalAction)) {
      return finalAction
    }

    if (typeof finalAction === 'object') {
      return (
        <Button
          type={finalAction.type || 'default'}
          icon={finalAction.icon}
          onClick={finalAction.onClick}
          size={size === 'small' ? 'small' : 'default'}
          {...finalAction.props}
        >
          {finalAction.text}
        </Button>
      )
    }

    return finalAction
  }

  return (
    <div
      style={{
        textAlign: 'center',
        ...currentSize.container,
        ...style
      }}
      className={className}
      {...props}
    >
      <Empty
        image={renderImage()}
        styles={{
          image: {
            height: size === 'small' ? 60 : size === 'large' ? 100 : 80,
            marginBottom: size === 'small' ? 16 : 24
          }
        }}
        description={
          <Space direction="vertical" size="small">
            <Title
              level={size === 'small' ? 5 : 4}
              style={{
                margin: 0,
                color: '#262626',
                ...currentSize.title
              }}
            >
              {finalTitle}
            </Title>
            {finalDescription && (
              <Text
                type="secondary"
                style={{
                  ...currentSize.description
                }}
              >
                {finalDescription}
              </Text>
            )}
          </Space>
        }
      >
        {renderAction()}
      </Empty>
    </div>
  )
}

// 預定義的空狀態組件
export const SearchEmptyState = ({ onRetry, ...props }) => (
  <EmptyState
    type="search"
    action={onRetry && {
      text: '重新搜索',
      icon: <SearchOutlined />,
      onClick: onRetry
    }}
    {...props}
  />
)

export const WordBooksEmptyState = ({ onCreate, ...props }) => (
  <EmptyState
    type="wordbooks"
    action={onCreate && {
      text: '創建單字本',
      icon: <PlusOutlined />,
      type: 'primary',
      onClick: onCreate
    }}
    {...props}
  />
)

export const HistoryEmptyState = (props) => (
  <EmptyState
    type="history"
    {...props}
  />
)

export const FavoritesEmptyState = (props) => (
  <EmptyState
    type="favorites"
    {...props}
  />
)

export const WordsEmptyState = ({ onAdd, ...props }) => (
  <EmptyState
    type="words"
    action={onAdd && {
      text: '添加單字',
      icon: <PlusOutlined />,
      type: 'primary',
      onClick: onAdd
    }}
    {...props}
  />
)

export const ErrorEmptyState = ({ onRetry, ...props }) => (
  <EmptyState
    type="error"
    action={onRetry && {
      text: '重新加載',
      icon: <ReloadOutlined />,
      type: 'primary',
      onClick: onRetry
    }}
    {...props}
  />
)

export const NetworkEmptyState = ({ onRetry, ...props }) => (
  <EmptyState
    type="network"
    action={onRetry && {
      text: '重試',
      icon: <ReloadOutlined />,
      type: 'primary',
      onClick: onRetry
    }}
    {...props}
  />
)

export default EmptyState
