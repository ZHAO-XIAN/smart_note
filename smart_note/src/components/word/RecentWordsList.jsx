// components/word/RecentWordsList.jsx
import React, { useState, useEffect } from 'react'
import { 
  Card, 
  List, 
  Typography, 
  Space, 
  Tag, 
  Button,
  Timeline,
  Avatar,
  Tooltip
} from 'antd'
import { 
  ClockCircleOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CalendarOutlined,
  HistoryOutlined
} from '@ant-design/icons'
import WordCard, { SimpleWordCard } from './WordCard'
import { LoadingSpinner, EmptyState, showDeleteConfirm } from '../common'
import { colors } from '../../config/theme'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

// 加載相對時間插件
dayjs.extend(relativeTime)

const { Title, Text } = Typography

/**
 * 🕒 最近單字列表組件
 * 顯示用戶最近查詢或學習的單字
 */

const RecentWordsList = ({
  words = [],
  loading = false,
  title = '🕒 最近學習',
  layout = 'list', // list, timeline, simple
  showTime = true,
  showActions = true,
  showClearAll = true,
  maxItems = 10,
  timeFormat = 'relative', // relative, absolute, both
  onWordClick,
  onWordAction,
  onClearAll,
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

  // 處理清除所有
  const handleClearAll = () => {
    showDeleteConfirm({
      title: '清除所有歷史記錄',
      content: '此操作將清除所有最近學習記錄，且無法恢復。您確定要繼續嗎？',
      onOk: () => {
        if (onClearAll) {
          onClearAll()
        }
      }
    })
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

  // 格式化時間
  const formatTime = (timestamp) => {
    const time = dayjs(timestamp)
    
    switch (timeFormat) {
      case 'relative':
        return time.fromNow()
      case 'absolute':
        return time.format('MM-DD HH:mm')
      case 'both':
        return `${time.format('MM-DD HH:mm')} (${time.fromNow()})`
      default:
        return time.fromNow()
    }
  }

  // 獲取時間顏色
  const getTimeColor = (timestamp) => {
    const hoursAgo = dayjs().diff(dayjs(timestamp), 'hour')
    
    if (hoursAgo <= 1) return colors.success // 1小時內 - 綠色
    if (hoursAgo <= 24) return colors.warning // 1天內 - 橙色
    if (hoursAgo <= 168) return colors.info // 1周內 - 藍色
    return colors.textSecondary // 超過1周 - 灰色
  }

  // 簡單列表布局
  const renderSimpleLayout = () => (
    <List
      size="small"
      dataSource={words.slice(0, maxItems)}
      renderItem={(word) => (
        <List.Item
          style={{ 
            cursor: 'pointer',
            padding: '8px 12px',
            borderRadius: '4px',
            marginBottom: '2px',
            transition: 'background-color 0.2s'
          }}
          onClick={() => handleWordClick(word)}
          className="recent-word-item"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <Space direction="vertical" size="small">
              <Text strong>{word.word}</Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {word.translation}
              </Text>
            </Space>
            
            {showTime && (
              <Text 
                type="secondary" 
                style={{ 
                  fontSize: '11px',
                  color: getTimeColor(word.timestamp)
                }}
              >
                {formatTime(word.timestamp)}
              </Text>
            )}
          </div>
        </List.Item>
      )}
    />
  )

  // 列表布局
  const renderListLayout = () => (
    <List
      dataSource={words.slice(0, maxItems)}
      renderItem={(word) => (
        <List.Item
          style={{ padding: '12px 0' }}
          actions={showActions ? [
            <Tooltip title="從歷史中移除">
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  handleWordAction('removeFromHistory', word)
                }}
              />
            </Tooltip>
          ] : []}
        >
          <List.Item.Meta
            avatar={
              <Avatar 
                style={{ 
                  backgroundColor: getTimeColor(word.timestamp),
                  color: '#fff'
                }}
                size="small"
              >
                {word.word.charAt(0).toUpperCase()}
              </Avatar>
            }
            title={
              <div 
                style={{ cursor: 'pointer' }}
                onClick={() => handleWordClick(word)}
              >
                <Space>
                  <Text strong>{word.word}</Text>
                  {word.masteryLevel > 0 && (
                    <Tag 
                      color={colors.mastery[word.masteryLevel]}
                      size="small"
                    >
                      {word.masteryLevel}★
                    </Tag>
                  )}
                </Space>
              </div>
            }
            description={
              <Space direction="vertical" size="small">
                <Text type="secondary">{word.translation}</Text>
                {showTime && (
                  <Space size="small">
                    <ClockCircleOutlined 
                      style={{ 
                        fontSize: '12px',
                        color: getTimeColor(word.timestamp)
                      }} 
                    />
                    <Text 
                      style={{ 
                        fontSize: '12px',
                        color: getTimeColor(word.timestamp)
                      }}
                    >
                      {formatTime(word.timestamp)}
                    </Text>
                  </Space>
                )}
              </Space>
            }
          />
        </List.Item>
      )}
    />
  )

  // 時間軸布局
  const renderTimelineLayout = () => (
    <Timeline
      items={words.slice(0, maxItems).map((word, index) => ({
        key: word.id || word.word || index,
        color: getTimeColor(word.timestamp),
        dot: <ClockCircleOutlined style={{ fontSize: '16px' }} />,
        label: showTime ? (
          <Text 
            style={{ 
              fontSize: '12px',
              color: getTimeColor(word.timestamp)
            }}
          >
            {formatTime(word.timestamp)}
          </Text>
        ) : null,
        children: (
          <div 
            style={{ 
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '4px',
              backgroundColor: '#fafafa',
              marginBottom: '8px'
            }}
            onClick={() => handleWordClick(word)}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Space>
                <Text strong style={{ fontSize: '16px' }}>
                  {word.word}
                </Text>
                {word.masteryLevel > 0 && (
                  <Tag 
                    color={colors.mastery[word.masteryLevel]}
                    size="small"
                  >
                    {word.masteryLevel}★
                  </Tag>
                )}
              </Space>
              <Text type="secondary">{word.translation}</Text>
              {word.queryType && (
                <Tag size="small" color="blue">
                  {word.queryType === 'search' ? '搜索' : 
                   word.queryType === 'ocr' ? 'OCR識別' : 
                   word.queryType === 'voice' ? '語音輸入' : '查詢'}
                </Tag>
              )}
            </Space>
          </div>
        )
      }))}
    />
  )

  // 選擇渲染布局
  const renderContent = () => {
    if (localLoading) {
      return <LoadingSpinner tip="加載最近學習記錄中..." />
    }

    if (!words || words.length === 0) {
      return (
        <EmptyState
          title="還沒有學習記錄"
          description="開始查詢單字，建立您的學習歷史"
          type="history"
          size="small"
        />
      )
    }

    switch (layout) {
      case 'simple':
        return renderSimpleLayout()
      case 'timeline':
        return renderTimelineLayout()
      case 'list':
      default:
        return renderListLayout()
    }
  }

  return (
    <Card
      title={
        <Space>
          <HistoryOutlined style={{ color: colors.primary }} />
          <span>{title}</span>
        </Space>
      }
      extra={
        <Space>
          {onRefresh && (
            <Button
              type="text"
              size="small"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={localLoading}
            >
              刷新
            </Button>
          )}
          {showClearAll && words.length > 0 && (
            <Button
              type="text"
              size="small"
              icon={<DeleteOutlined />}
              onClick={handleClearAll}
              danger
            >
              清除
            </Button>
          )}
        </Space>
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
            顯示最近 {maxItems} 個，共 {words.length} 個學習記錄
          </Text>
        </div>
      )}

      {/* CSS 樣式 */}
      <style jsx>{`
        .recent-word-item:hover {
          background-color: #f5f5f5;
        }
      `}</style>
    </Card>
  )
}

// 緊湊型最近單字列表
export const CompactRecentWordsList = (props) => (
  <RecentWordsList
    {...props}
    layout="simple"
    showActions={false}
    showClearAll={false}
    maxItems={5}
    timeFormat="relative"
  />
)

// 時間軸型最近單字列表
export const TimelineRecentWordsList = (props) => (
  <RecentWordsList
    {...props}
    layout="timeline"
    maxItems={8}
    timeFormat="both"
  />
)

export default RecentWordsList
