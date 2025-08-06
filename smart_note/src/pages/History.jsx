// src/pages/History.jsx
import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Timeline,
  Button,
  Space,
  Typography,
  Tag,
  Input,
  DatePicker,
  Row,
  Col,
  Tabs,
  message,
  Empty,
  Tooltip,
  Spin,
  Modal
} from 'antd'
import {
  SearchOutlined,
  FilterOutlined,
  HeartOutlined,
  DeleteOutlined
} from '@ant-design/icons'
import { LoadingSpinner, EmptyState } from '../components/common'
import { colors } from '../config/theme'
import wordHistoryService from '../services/wordHistoryService'
import authService from '../services/authService'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

// 配置 dayjs 時區插件
dayjs.extend(utc)
dayjs.extend(timezone)

const { Title, Text } = Typography
const { RangePicker } = DatePicker

/**
 * 📖 學習歷史頁面
 * 顯示用戶的學習歷史記錄，包括查詢記錄、收藏記錄等
 */
const History = () => {
  const [loading, setLoading] = useState(true)
  const [historyData, setHistoryData] = useState([])
  const [filteredData, setFilteredData] = useState([])
  const [searchValue, setSearchValue] = useState('')
  const [dateRange, setDateRange] = useState(null)
  const [activeTab, setActiveTab] = useState('list')

  // 統計數據
  const [statsData, setStatsData] = useState({
    totalQueries: 0,
    uniqueWords: 0,
    averageDaily: 0,
    mostActiveDay: '',
    favoriteCount: 0
  })

  // 數據加載
  useEffect(() => {
    const loadHistoryData = async () => {
      setLoading(true)
      
      try {
        // 檢查是否有認證 token
        const token = localStorage.getItem('authToken') ||
                     localStorage.getItem('token') || 
                     localStorage.getItem('access_token') ||
                     localStorage.getItem('accessToken')
        
        if (!token) {
          console.warn('未找到認證 token，無法載入歷史記錄')
          message.warning('請先登入以查看歷史記錄')
          setHistoryData([])
          setFilteredData([])
          setLoading(false)
          return
        }

        // 使用 wordHistoryService 獲取歷史記錄
        const response = await wordHistoryService.getWordHistory(1, 50)
        console.log('API 響應:', response)
        console.log('歷史數據載入成功，記錄數量:', response?.records?.length || 0)
        console.log('第一筆記錄詳細:', response?.records?.[0])

        if (response && response.records) {
          // 格式化歷史數據以符合前端顯示需求
          const formattedData = response.records.map((item, index) => ({
            key: item.id || index,
            id: item.id || index,
            word: item.word || '',
            translation: item.translation || '',
            timestamp: item.queried_at || item.query_time || item.last_queried_at || item.created_at || '',
            queryCount: item.query_count || 1,
            isFavorite: item.is_favorited || item.is_favorite || false,
            pronunciation: item.pronunciation || '',
            example_sentence: item.example_sentence || '',
            synonyms: item.synonyms || item.similar_words || [],
            ai_response: item.ai_response || '',
            definition: item.definition || ''
          }))
          
          console.log('格式化後的數據:', formattedData)

          setHistoryData(formattedData)
          setFilteredData(formattedData)
        } else {
          console.log('無歷史記錄數據')
          setHistoryData([])
          setFilteredData([])
        }
      } catch (error) {
        console.error('Failed to load history data:', error)
        
        // 檢查是否是認證錯誤
        if (error.response?.status === 401 || error.response?.status === 403) {
          message.error('認證失敗，請重新登入')
          localStorage.removeItem('token')
          localStorage.removeItem('access_token')
          localStorage.removeItem('authToken')
        } else {
          message.error('載入歷史記錄失敗')
        }
        
        setHistoryData([])
        setFilteredData([])
      }
      
      setLoading(false)
    }

    loadHistoryData()
  }, [])

  // 搜索和過濾
  useEffect(() => {
    let filtered = [...historyData]

    // 搜索過濾
    if (searchValue) {
      filtered = filtered.filter(item =>
        item.word.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.translation.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    // 日期範圍過濾
    if (dateRange && dateRange.length === 2) {
      const [startDate, endDate] = dateRange
      filtered = filtered.filter(item => {
        const itemDate = dayjs(item.timestamp).tz('Asia/Taipei')
        const startTaiwan = startDate.tz('Asia/Taipei').startOf('day')
        const endTaiwan = endDate.tz('Asia/Taipei').endOf('day')
        return itemDate.isAfter(startTaiwan) && itemDate.isBefore(endTaiwan)
      })
    }

    setFilteredData(filtered)
  }, [historyData, searchValue, dateRange])

  // 表格列定義
  const columns = [
    {
      title: '單字',
      dataIndex: 'word',
      key: 'word',
      width: 120,
      render: (word, record) => (
        <Space>
          <Text style={{ fontWeight: 'bold', fontSize: '16px' }}>
            {word}
          </Text>
          {record.isFavorite && (
            <HeartOutlined style={{ color: colors.error }} />
          )}
        </Space>
      )
    },
    {
      title: '翻譯',
      dataIndex: 'translation',
      key: 'translation',
      width: 150,
      ellipsis: true
    },
    {
      title: '查詢時間',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 120,
      render: (timestamp) => {
        console.log('原始時間戳:', timestamp)
        
        if (!timestamp) {
          return <Text type="secondary">-</Text>
        }
        
        // 後端儲存的是 UTC 時間，需要轉換為台灣時間
        let taiwanTime
        try {
          // 如果時間戳包含 'Z' 表示是 ISO 格式的 UTC 時間
          if (timestamp.includes('Z')) {
            taiwanTime = dayjs(timestamp).tz('Asia/Taipei')
          } else {
            // 假設是 UTC 時間但沒有 Z 後綴，手動轉換
            taiwanTime = dayjs.utc(timestamp).tz('Asia/Taipei')
          }
        } catch (error) {
          console.error('時間解析錯誤:', error)
          taiwanTime = dayjs().tz('Asia/Taipei')
        }
        
        console.log('台灣時間:', taiwanTime.format('YYYY-MM-DD HH:mm:ss'))
        
        return (
          <Tooltip title={`台灣時間: ${taiwanTime.format('YYYY-MM-DD HH:mm:ss')}`}>
            <Text type="secondary">
              {taiwanTime.format('MM-DD HH:mm')}
            </Text>
          </Tooltip>
        )
      }
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Tooltip title="從歷史中移除">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteHistory(record)}
          />
        </Tooltip>
      )
    }
  ]

  // 刪除歷史記錄
  const handleDeleteHistory = (record) => {
    setHistoryData(prev => prev.filter(item => item.id !== record.id))
  }

  // 清除所有歷史
  const handleClearAllHistory = () => {
    Modal.confirm({
      title: '確認清除',
      content: '確定要清除所有學習歷史記錄嗎？此操作無法恢復。',
      okText: '確認清除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        setHistoryData([])
        message.success('歷史記錄已清除')
      }
    })
  }

  if (loading) {
    return <LoadingSpinner tip="正在加載學習歷史..." />
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2} style={{ margin: 0, color: colors.primary }}>
          📖 學習歷史
        </Title>
        <Text type="secondary">
          回顧您的學習軌跡，掌握學習進度
        </Text>
      </div>

      {/* 過濾器區域 */}
      <Card size="small" style={{ marginBottom: '24px' }}>
        <div className="filters-section">
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={12} md={8} lg={6}>
              <Input
                placeholder="搜索單字、翻譯..."
                prefix={<SearchOutlined />}
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                style={{ width: '100%' }}
                placeholder={['開始日期', '結束日期']}
              />
            </Col>
            <Col xs={24} sm={24} md={8} lg={6}>
              <Button 
                danger
                icon={<DeleteOutlined />}
                onClick={handleClearAllHistory}
              >
                清除全部
              </Button>
            </Col>
          </Row>
        </div>
      </Card>

      {/* 主要內容區域 */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'list',
              label: '📋 列表視圖',
              children: (
                filteredData.length === 0 ? (
                  <EmptyState
                    title="暫無學習記錄"
                    description={searchValue ? "沒有找到匹配的記錄" : "開始學習來建立您的歷史記錄"}
                    type="history"
                  />
                ) : (
                  <Table
                    columns={columns}
                    dataSource={filteredData}
                    rowKey="id"
                    pagination={{
                      total: filteredData.length,
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) =>
                        `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`
                    }}
                    scroll={{ x: 800 }}
                  />
                )
              )
            },
            {
              key: 'timeline',
              label: '⏰ 時間軸',
              children: (
                filteredData.length === 0 ? (
                  <EmptyState
                    title="暫無學習記錄"
                    description="開始學習來建立您的時間軸"
                    type="history"
                  />
                ) : (
                  <div style={{ maxHeight: '600px', overflow: 'auto', padding: '16px 0' }}>
                    <Timeline>
                      {filteredData
                        .sort((a, b) => {
                          const aTime = dayjs(a.timestamp).tz('Asia/Taipei')
                          const bTime = dayjs(b.timestamp).tz('Asia/Taipei')
                          return bTime.valueOf() - aTime.valueOf()
                        })
                        .map(item => (
                          <Timeline.Item
                            key={item.id}
                            dot={<SearchOutlined style={{ color: colors.primary }} />}
                            color={item.isFavorite ? 'red' : 'blue'}
                          >
                            <div style={{ marginBottom: '8px' }}>
                              <Space align="start">
                                <div>
                                  <Text
                                    style={{ 
                                      fontWeight: 'bold', 
                                      fontSize: '16px'
                                    }}
                                  >
                                    {item.word}
                                  </Text>
                                  <div style={{ marginTop: '4px' }}>
                                    <Text type="secondary">{item.translation}</Text>
                                  </div>
                                  <div style={{ marginTop: '8px' }}>
                                    <Space>
                                      {item.isFavorite && (
                                        <Tag color="red">收藏</Tag>
                                      )}
                                      <Text type="secondary" style={{ fontSize: '12px' }}>
                                        {dayjs(item.timestamp).tz('Asia/Taipei').format('MM-DD HH:mm')}
                                      </Text>
                                    </Space>
                                  </div>
                                </div>
                              </Space>
                            </div>
                          </Timeline.Item>
                        ))}
                    </Timeline>
                  </div>
                )
              )
            }
          ]}
        />
      </Card>
    </div>
  )
}

export default History
