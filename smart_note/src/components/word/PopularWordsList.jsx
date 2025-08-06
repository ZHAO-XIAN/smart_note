// components/word/PopularWordsList.jsx
import React, { useState, useEffect } from 'react'
import { 
  Card, 
  List, 
  Typography, 
  Space, 
  Tag, 
  Button,
  Skeleton,
  Badge,
  Row,
  Col
} from 'antd'
import { 
  FireOutlined,
  RiseOutlined,
  EyeOutlined,
  UserOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import WordCard, { SimpleWordCard } from './WordCard'
import { LoadingSpinner, EmptyState } from '../common'
import { colors } from '../../config/theme'

const { Title, Text } = Typography

/**
 * 🔥 熱門單字列表組件
 * 顯示最受歡迎和最常查詢的單字
 */

const PopularWordsList = ({
  words = [],
  loading = false,
  title = '🔥 熱門單字',
  layout = 'list', // list, grid, simple
  showRanking = true,
  showStats = true,
  showActions = true,
  maxItems = 10,
  onWordClick,
  onWordAction,
  onRefresh,
  style = {},
  ...props
}) => {
  const [localLoading, setLocalLoading] = useState(loading)

  useEffect(() => {
    setLocalLoading(loading)
  }, [loading])

  // 處理刷新
  const handleRefresh = async () => {
    if (onRefresh) {
      setLocalLoading(true)
      try {
        await onRefresh()
      } finally {
        setLocalLoading(false)
      }
    }
  }

  // 處理單字點擊
  const handleWordClick = (word) => {
    if (onWordClick) {
      onWordClick(word)
    }
  }

  // 處理單字操作
  const handleWordAction = (action, word, ...args) => {
    if (onWordAction) {
      onWordAction(action, word, ...args)
    }
  }

  // 獲取排名顏色
  const getRankingColor = (index) => {
    if (index === 0) return '#FFD700' // 金色
    if (index === 1) return '#C0C0C0' // 銀色
    if (index === 2) return '#CD7F32' // 銅色
    return colors.textSecondary
  }

  // 渲染排名標記
  const renderRanking = (index) => {
    if (!showRanking) return null

    const ranking = index + 1
    const color = getRankingColor(index)
    
    return (
      <div style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        backgroundColor: color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '14px',
        marginRight: '12px'
      }}>
        {ranking}
      </div>
    )
  }

  // 渲染統計信息
  const renderStats = (word) => {
    if (!showStats) return null

    return (
      <Space size="large">
        {word.queryCount && (
          <Space size="small">
            <EyeOutlined style={{ color: colors.textSecondary }} />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {word.queryCount} 次查詢
            </Text>
          </Space>
        )}
        {word.userCount && (
          <Space size="small">
            <UserOutlined style={{ color: colors.textSecondary }} />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {word.userCount} 人學習
            </Text>
          </Space>
        )}
        {word.trend && (
          <Tag 
            color={word.trend === 'up' ? 'green' : word.trend === 'down' ? 'red' : 'blue'}
            size="small"
          >
            <RiseOutlined style={{ fontSize: '10px' }} />
            {word.trend === 'up' ? '上升' : word.trend === 'down' ? '下降' : '穩定'}
          </Tag>
        )}
      </Space>
    )
  }

  // 簡單列表布局
  const renderSimpleLayout = () => (
    <List
      size="small"
      dataSource={words.slice(0, maxItems)}
      renderItem={(word, index) => (
        <List.Item
          style={{ 
            cursor: 'pointer',
            padding: '12px 16px',
            borderRadius: '6px',
            marginBottom: '4px',
            backgroundColor: '#fafafa',
            transition: 'all 0.2s'
          }}
          onClick={() => handleWordClick(word)}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#f0f0f0'
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#fafafa'
          }}
        >
          <Space align="center" style={{ width: '100%' }}>
            {renderRanking(index)}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space direction="vertical" size="small">
                  <Text strong style={{ fontSize: '16px' }}>
                    {word.word}
                  </Text>
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    {word.translation}
                  </Text>
                </Space>
                {renderStats(word)}
              </div>
            </div>
          </Space>
        </List.Item>
      )}
    />
  )

  // 列表布局
  const renderListLayout = () => (
    <List
      dataSource={words.slice(0, maxItems)}
      renderItem={(word, index) => (
        <List.Item style={{ padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            {renderRanking(index)}
            <div style={{ flex: 1 }}>
              <SimpleWordCard
                {...word}
                style={{ width: '100%' }}
                showActions={showActions}
                onClick={() => handleWordClick(word)}
                onFavorite={(wordText, isFav) => 
                  handleWordAction('favorite', word, isFav)
                }
                onAddToWordBook={(wordText) => 
                  handleWordAction('addToWordBook', word)
                }
              />
            </div>
          </div>
        </List.Item>
      )}
    />
  )

  // 網格布局
  const renderGridLayout = () => (
    <Row gutter={[12, 12]}>
      {words.slice(0, maxItems).map((word, index) => (
        <Col key={word.id || word.word} xs={24} sm={12} md={8} lg={6}>
          <Badge 
            count={index + 1} 
            style={{ 
              backgroundColor: getRankingColor(index),
              color: '#fff'
            }}
          >
            <WordCard
              {...word}
              size="small"
              style={{ width: '100%' }}
              showActions={showActions}
              onClick={() => handleWordClick(word)}
              onFavorite={(wordText, isFav) => 
                handleWordAction('favorite', word, isFav)
              }
              onAddToWordBook={(wordText) => 
                handleWordAction('addToWordBook', word)
              }
            />
          </Badge>
        </Col>
      ))}
    </Row>
  )

  // 選擇渲染布局
  const renderContent = () => {
    if (localLoading) {
      return <LoadingSpinner tip="加載熱門單字中..." />
    }

    if (!words || words.length === 0) {
      return (
        <EmptyState
          title="暫無熱門單字"
          description="當前還沒有熱門單字數據"
          size="small"
        />
      )
    }

    switch (layout) {
      case 'simple':
        return renderSimpleLayout()
      case 'grid':
        return renderGridLayout()
      case 'list':
      default:
        return renderListLayout()
    }
  }

  return (
    <Card
      title={
        <Space>
          <FireOutlined style={{ color: '#ff4d4f' }} />
          <span>{title}</span>
        </Space>
      }
      extra={
        onRefresh && (
          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            loading={localLoading}
          >
            刷新
          </Button>
        )
      }
      size="small"
      style={style}
      styles={{ body: { padding: layout === 'simple' ? '8px' : '16px' } }}
      {...props}
    >
      {renderContent()}
      
      {words.length > maxItems && (
        <div style={{ 
          textAlign: 'center', 
          marginTop: '16px',
          paddingTop: '16px',
          borderTop: `1px solid ${colors.borderLight}`
        }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            顯示前 {maxItems} 個，共 {words.length} 個熱門單字
          </Text>
        </div>
      )}
    </Card>
  )
}

// 緊湊型熱門單字列表
export const CompactPopularWordsList = (props) => (
  <PopularWordsList
    {...props}
    layout="simple"
    showActions={false}
    showStats={false}
    maxItems={5}
  />
)

// 網格型熱門單字列表
export const GridPopularWordsList = (props) => (
  <PopularWordsList
    {...props}
    layout="grid"
    maxItems={8}
  />
)

export default PopularWordsList
