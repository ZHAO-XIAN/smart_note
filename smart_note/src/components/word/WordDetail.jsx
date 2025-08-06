// components/word/WordDetail.jsx
import React, { useState, useEffect } from 'react'
import { 
  Modal, 
  Typography, 
  Space, 
  Tag, 
  Button, 
  Rate,
  Divider,
  Tabs,
  List,
  Timeline,
  Row,
  Col,
  Card,
  Tooltip,
  message
} from 'antd'
import { 
  SoundOutlined,
  HeartOutlined,
  HeartFilled,
  BookOutlined,
  CloseOutlined,
  CopyOutlined,
  ShareAltOutlined,
  HistoryOutlined,
  BarChartOutlined,
  EditOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { colors } from '../../config/theme'

const { Title, Text, Paragraph } = Typography

/**
 * 📖 單字詳情組件
 * 顯示單字的完整詳細信息，包含歷史記錄、統計等
 */

const WordDetail = ({
  open,
  word,
  translation,
  pronunciation,
  partOfSpeech,
  definitions = [],
  exampleSentences = [],
  synonyms = [],
  antonyms = [],
  etymology,
  masteryLevel = 0,
  isFavorite = false,
  queryHistory = [],
  statistics = {},
  wordBooks = [],
  onClose,
  onFavorite,
  onAddToWordBook,
  onUpdateMastery,
  onPlayPronunciation,
  onCopy,
  onShare,
  onEdit,
  loading = false,
  ...props
}) => {
  const [activeTab, setActiveTab] = useState('basic')
  const [actionLoading, setActionLoading] = useState({})

  // 處理操作加載狀態
  const setOperationLoading = (operation, loading) => {
    setActionLoading(prev => ({
      ...prev,
      [operation]: loading
    }))
  }

  // 處理收藏切換
  const handleFavoriteToggle = async () => {
    try {
      setOperationLoading('favorite', true)
      await onFavorite?.(word, !isFavorite)
      message.success(isFavorite ? '已取消收藏' : '已添加收藏')
    } catch (error) {
      message.error('操作失敗，請重試')
    } finally {
      setOperationLoading('favorite', false)
    }
  }

  // 處理掌握度更新
  const handleMasteryUpdate = async (level) => {
    try {
      await onUpdateMastery?.(word, level)
      message.success('掌握度已更新')
    } catch (error) {
      message.error('更新失敗，請重試')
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
    const textToCopy = `${word} [${pronunciation}] - ${translation}`
    navigator.clipboard.writeText(textToCopy)
    message.success('已復制到剪貼板')
    onCopy?.(word, textToCopy)
  }

  // 渲染基本信息標籤頁
  const renderBasicTab = () => (
    <div style={{ padding: '16px 0' }}>
      {/* 主要信息 */}
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 單字標題 */}
        <div>
          <Space align="center" style={{ marginBottom: '8px' }}>
            <Title level={2} style={{ margin: 0, color: colors.primary }}>
              {word}
            </Title>
            {pronunciation && (
              <Button
                type="text"
                icon={<SoundOutlined />}
                onClick={handlePronunciation}
                size="large"
              />
            )}
          </Space>
          
          {pronunciation && (
            <Text type="secondary" style={{ fontSize: '16px' }}>
              {pronunciation}
            </Text>
          )}

          {partOfSpeech && (
            <div style={{ marginTop: '8px' }}>
              <Tag color="blue">{partOfSpeech}</Tag>
            </div>
          )}
        </div>

        <Divider />

        {/* 翻譯 */}
        <div>
          <Title level={4}>翻譯</Title>
          <Paragraph style={{ fontSize: '16px', lineHeight: '1.6' }}>
            {translation}
          </Paragraph>
        </div>

        {/* 定義 */}
        {definitions.length > 0 && (
          <div>
            <Title level={4}>詳細定義</Title>
            <List
              size="small"
              dataSource={definitions}
              renderItem={(definition, index) => (
                <List.Item>
                  <Text>
                    <Text strong>{index + 1}.</Text> {definition}
                  </Text>
                </List.Item>
              )}
            />
          </div>
        )}

        {/* 例句 */}
        {exampleSentences.length > 0 && (
          <div>
            <Title level={4}>例句</Title>
            <List
              size="small"
              dataSource={exampleSentences}
              renderItem={(sentence, index) => (
                <List.Item>
                  <Text italic style={{ lineHeight: '1.5' }}>
                    "{sentence}"
                  </Text>
                </List.Item>
              )}
            />
          </div>
        )}

        {/* 同義詞和反義詞 */}
        {(synonyms.length > 0 || antonyms.length > 0) && (
          <Row gutter={24}>
            {synonyms.length > 0 && (
              <Col span={12}>
                <Title level={4}>同義詞</Title>
                <Space size="small" wrap>
                  {synonyms.map((synonym, index) => (
                    <Tag key={index} color="green">{synonym}</Tag>
                  ))}
                </Space>
              </Col>
            )}
            
            {antonyms.length > 0 && (
              <Col span={12}>
                <Title level={4}>反義詞</Title>
                <Space size="small" wrap>
                  {antonyms.map((antonym, index) => (
                    <Tag key={index} color="red">{antonym}</Tag>
                  ))}
                </Space>
              </Col>
            )}
          </Row>
        )}

        {/* 詞源 */}
        {etymology && (
          <div>
            <Title level={4}>詞源</Title>
            <Text style={{ lineHeight: '1.6' }}>{etymology}</Text>
          </div>
        )}
      </Space>
    </div>
  )

  // 渲染學習記錄標籤頁
  const renderHistoryTab = () => (
    <div style={{ padding: '16px 0' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 掌握度 */}
        <Card size="small">
          <Space direction="vertical" style={{ width: '100%' }}>
            <Title level={4} style={{ margin: 0 }}>學習掌握度</Title>
            <Space align="center">
              <Rate
                value={masteryLevel}
                onChange={handleMasteryUpdate}
                style={{ fontSize: '20px' }}
              />
              <Text style={{ color: colors.mastery[masteryLevel] }}>
                {masteryLevel}/5 星
              </Text>
            </Space>
          </Space>
        </Card>

        {/* 查詢歷史 */}
        {queryHistory.length > 0 && (
          <div>
            <Title level={4}>查詢歷史</Title>
            <Timeline>
              {queryHistory.map((record, index) => (
                <Timeline.Item key={index}>
                  <Space direction="vertical" size="small">
                    <Text strong>
                      {dayjs(record.timestamp).format('YYYY-MM-DD HH:mm')}
                    </Text>
                    <Text type="secondary">{record.action || '查詢單字'}</Text>
                  </Space>
                </Timeline.Item>
              ))}
            </Timeline>
          </div>
        )}

        {/* 所屬單字本 */}
        {wordBooks.length > 0 && (
          <div>
            <Title level={4}>已添加到單字本</Title>
            <Space size="small" wrap>
              {wordBooks.map((book) => (
                <Tag key={book.id} color="blue">
                  {book.name}
                </Tag>
              ))}
            </Space>
          </div>
        )}
      </Space>
    </div>
  )

  // 渲染統計標籤頁
  const renderStatsTab = () => (
    <div style={{ padding: '16px 0' }}>
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">總查詢次數</Text>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: colors.primary }}>
                {statistics.queryCount || 0}
              </div>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">學習天數</Text>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: colors.success }}>
                {statistics.learningDays || 0}
              </div>
            </div>
          </Card>
        </Col>

        <Col span={12}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">上次查詢</Text>
              <div style={{ fontSize: '14px', color: colors.textSecondary }}>
                {statistics.lastQueried 
                  ? dayjs(statistics.lastQueried).format('MM-DD HH:mm')
                  : '無記錄'
                }
              </div>
            </div>
          </Card>
        </Col>

        <Col span={12}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">掌握進度</Text>
              <div style={{ fontSize: '14px', color: colors.mastery[masteryLevel] }}>
                {masteryLevel > 0 ? `${(masteryLevel / 5 * 100).toFixed(0)}%` : '未開始'}
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )

  return (
    <Modal
      open={open}
      title={null}
      footer={null}
      onCancel={onClose}
      width={800}
      style={{ top: 20 }}
      styles={{ body: { padding: 0 } }}
      {...props}
    >
      {/* 自定義標題欄 */}
      <div style={{ 
        padding: '16px 24px',
        borderBottom: `1px solid ${colors.borderLight}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Title level={3} style={{ margin: 0 }}>
          單字詳情
        </Title>
        
        <Space>
          <Tooltip title={isFavorite ? '取消收藏' : '添加收藏'}>
            <Button
              type={isFavorite ? 'primary' : 'default'}
              icon={isFavorite ? <HeartFilled /> : <HeartOutlined />}
              onClick={handleFavoriteToggle}
              loading={actionLoading.favorite}
            />
          </Tooltip>

          <Tooltip title="添加到單字本">
            <Button
              icon={<BookOutlined />}
              onClick={() => onAddToWordBook?.(word)}
            />
          </Tooltip>

          <Tooltip title="復制">
            <Button
              icon={<CopyOutlined />}
              onClick={handleCopy}
            />
          </Tooltip>

          <Tooltip title="分享">
            <Button
              icon={<ShareAltOutlined />}
              onClick={() => onShare?.(word)}
            />
          </Tooltip>

          {onEdit && (
            <Tooltip title="編輯">
              <Button
                icon={<EditOutlined />}
                onClick={() => onEdit(word)}
              />
            </Tooltip>
          )}

          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        </Space>
      </div>

      {/* 標籤頁內容 */}
      <div style={{ padding: '0 24px 24px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'basic',
              label: '基本信息',
              children: renderBasicTab()
            },
            {
              key: 'history',
              label: (
                <Space>
                  <HistoryOutlined />
                  學習記錄
                </Space>
              ),
              children: renderHistoryTab()
            },
            {
              key: 'stats',
              label: (
                <Space>
                  <BarChartOutlined />
                  統計分析
                </Space>
              ),
              children: renderStatsTab()
            }
          ]}
        />
      </div>
    </Modal>
  )
}

export default WordDetail
