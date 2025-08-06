// components/word/WordCard.jsx
import React, { useState } from 'react'
import { 
  Card, 
  Typography, 
  Space, 
  Tag, 
  Button, 
  Dropdown, 
  Rate,
  Badge,
  Tooltip
} from 'antd'
import { 
  SoundOutlined,
  HeartOutlined,
  HeartFilled,
  BookOutlined,
  MoreOutlined,
  StarOutlined,
  StarFilled,
  CopyOutlined,
  ShareAltOutlined
} from '@ant-design/icons'
import { colors } from '../../config/theme'

const { Text, Paragraph } = Typography

/**
 * 📝 單字卡片組件
 * 顯示單字的詳細信息，包含發音、翻譯、例句等
 */

const WordCard = ({
  word,
  translation,
  pronunciation,
  exampleSentence,
  partOfSpeech,
  masteryLevel = 0,
  isFavorite = false,
  queryCount = 0,
  createdAt,
  onFavorite,
  onAddToWordBook,
  onUpdateMastery,
  onPlayPronunciation,
  onCopy,
  onShare,
  showActions = true,
  showStats = true,
  size = 'default', // small, default, large
  hoverable = true,
  style = {},
  ...props
}) => {
  const [loading, setLoading] = useState(false)

  // 處理收藏切換
  const handleFavoriteToggle = async () => {
    if (!onFavorite) return
    
    try {
      setLoading(true)
      await onFavorite(word, !isFavorite)
    } catch (error) {
      console.error('切換收藏失敗:', error)
    } finally {
      setLoading(false)
    }
  }

  // 處理掌握度更新
  const handleMasteryUpdate = async (level) => {
    if (!onUpdateMastery) return
    
    try {
      await onUpdateMastery(word, level)
    } catch (error) {
      console.error('更新掌握度失敗:', error)
    }
  }

  // 處理發音播放
  const handlePronunciation = () => {
    if (onPlayPronunciation) {
      onPlayPronunciation(word, pronunciation)
    } else {
      // 使用瀏覽器 Speech API
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word)
        utterance.lang = 'en-US'
        speechSynthesis.speak(utterance)
      }
    }
  }

  // 處理復制
  const handleCopy = () => {
    const textToCopy = `${word} - ${translation}`
    navigator.clipboard.writeText(textToCopy)
    if (onCopy) onCopy(word, textToCopy)
  }

  // 更多操作菜單
  const moreMenuItems = [
    {
      key: 'addToWordBook',
      label: '添加到單字本',
      icon: <BookOutlined />,
      onClick: () => onAddToWordBook?.(word)
    },
    {
      key: 'copy',
      label: '復制單字',
      icon: <CopyOutlined />,
      onClick: handleCopy
    },
    {
      key: 'share',
      label: '分享',
      icon: <ShareAltOutlined />,
      onClick: () => onShare?.(word)
    }
  ]

  // 獲取掌握度顏色
  const getMasteryColor = (level) => {
    return colors.mastery[level] || colors.textSecondary
  }

  // 根據大小設置樣式
  const sizeStyles = {
    small: {
      padding: '12px',
      fontSize: '14px'
    },
    default: {
      padding: '16px',
      fontSize: '16px'
    },
    large: {
      padding: '20px',
      fontSize: '18px'
    }
  }

  const currentSize = sizeStyles[size] || sizeStyles.default

  return (
    <Card
      hoverable={hoverable}
      style={{
        width: '100%',
        ...style
      }}
      styles={{
        body: {
          padding: currentSize.padding
        }
      }}
      {...props}
    >
      <div style={{ position: 'relative' }}>
        {/* 收藏標記 */}
        {isFavorite && (
          <Badge
            count={<HeartFilled style={{ color: colors.error, fontSize: '12px' }} />}
            style={{ position: 'absolute', top: '-8px', right: '-8px' }}
          />
        )}

        {/* 標題行 */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          marginBottom: '12px'
        }}>
          <div style={{ flex: 1 }}>
            {/* 單字和發音 */}
            <Space align="center" style={{ marginBottom: '4px' }}>
              <Text 
                strong 
                style={{ 
                  fontSize: currentSize.fontSize,
                  color: colors.primary 
                }}
              >
                {word}
              </Text>
              
              {pronunciation && (
                <Button
                  type="text"
                  size="small"
                  icon={<SoundOutlined />}
                  onClick={handlePronunciation}
                  style={{ padding: '0 4px' }}
                />
              )}
            </Space>

            {/* 發音標記 */}
            {pronunciation && (
              <Text 
                type="secondary" 
                style={{ fontSize: '12px', display: 'block' }}
              >
                {pronunciation}
              </Text>
            )}
          </div>

          {/* 操作按鈕 */}
          {showActions && (
            <Space>
              <Tooltip title={isFavorite ? '取消收藏' : '添加收藏'}>
                <Button
                  type="text"
                  size="small"
                  icon={isFavorite ? <HeartFilled /> : <HeartOutlined />}
                  onClick={handleFavoriteToggle}
                  loading={loading}
                  style={{ 
                    color: isFavorite ? colors.error : colors.textSecondary 
                  }}
                />
              </Tooltip>
              
              <Dropdown
                menu={{ items: moreMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<MoreOutlined />}
                />
              </Dropdown>
            </Space>
          )}
        </div>

        {/* 詞性標籤 */}
        {partOfSpeech && (
          <div style={{ marginBottom: '8px' }}>
            <Tag color="blue" size="small">
              {partOfSpeech}
            </Tag>
          </div>
        )}

        {/* 翻譯 */}
        <Paragraph
          style={{ 
            marginBottom: '12px',
            fontSize: '14px',
            lineHeight: '1.5'
          }}
        >
          <Text>{translation}</Text>
        </Paragraph>

        {/* 例句 */}
        {exampleSentence && (
          <div style={{ marginBottom: '12px' }}>
            <Text 
              type="secondary" 
              style={{ 
                fontSize: '13px',
                fontStyle: 'italic',
                lineHeight: '1.4'
              }}
            >
              "{exampleSentence}"
            </Text>
          </div>
        )}

        {/* 掌握度 */}
        {masteryLevel > 0 && (
          <div style={{ marginBottom: '8px' }}>
            <Space align="center">
              <Text style={{ fontSize: '12px', color: colors.textSecondary }}>
                掌握度:
              </Text>
              <Rate
                count={5}
                value={masteryLevel}
                size="small"
                onChange={handleMasteryUpdate}
                style={{ fontSize: '14px' }}
              />
              <Text style={{ 
                fontSize: '12px', 
                color: getMasteryColor(masteryLevel) 
              }}>
                {masteryLevel}/5
              </Text>
            </Space>
          </div>
        )}

        {/* 統計信息 */}
        {showStats && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: `1px solid ${colors.borderLight}`
          }}>
            <Space size="large">
              {queryCount > 0 && (
                <Text style={{ fontSize: '12px', color: colors.textSecondary }}>
                  查詢 {queryCount} 次
                </Text>
              )}
              {createdAt && (
                <Text style={{ fontSize: '12px', color: colors.textSecondary }}>
                  {new Date(createdAt).toLocaleDateString()}
                </Text>
              )}
            </Space>
          </div>
        )}
      </div>
    </Card>
  )
}

// 簡化版單字卡片
export const SimpleWordCard = ({ word, translation, ...props }) => (
  <WordCard
    word={word}
    translation={translation}
    showActions={false}
    showStats={false}
    size="small"
    {...props}
  />
)

// 緊湊版單字卡片
export const CompactWordCard = ({ word, translation, ...props }) => (
  <WordCard
    word={word}
    translation={translation}
    showActions={false}
    showStats={false}
    size="small"
    style={{ marginBottom: '8px' }}
    {...props}
  />
)

// 列表版單字卡片
export const ListWordCard = ({ word, translation, ...props }) => (
  <WordCard
    word={word}
    translation={translation}
    showActions={true}
    showStats={true}
    size="default"
    hoverable={false}
    {...props}
  />
)

// 收藏單字卡片
export const FavoriteWordCard = ({ onRemoveFavorite, ...props }) => (
  <WordCard
    {...props}
    isFavorite={true}
    onFavorite={onRemoveFavorite}
  />
)

// 單字本中的單字卡片
export const WordBookWordCard = ({ 
  masteryLevel, 
  onUpdateMastery, 
  onRemoveFromBook,
  ...props 
}) => (
  <WordCard
    {...props}
    masteryLevel={masteryLevel}
    onUpdateMastery={onUpdateMastery}
    onAddToWordBook={null} // 已在單字本中，不顯示添加按鈕
  />
)

export default WordCard
