// src/pages/WordHelper.jsx - Enhanced Version
import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Input, 
  Button, 
  Space, 
  Typography, 
  Tabs, 
  Tag, 
  List, 
  Modal,
  Select,
  message,
  Divider,
  Upload,
  Image,
  Tooltip,
  Badge,
  Spin,
  Empty
} from 'antd'
import { 
  SearchOutlined, 
  CameraOutlined, 
  HistoryOutlined, 
  StarOutlined, 
  StarFilled,
  BookOutlined,
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UploadOutlined,
  ClearOutlined
} from '@ant-design/icons'
import { WordCard, WordDetail, WordSearchBar } from '../components/word'
import { wordService, wordHistoryService, wordBookService } from '../services'
import backendApi from '../services/axiosInstance'

const { TextArea } = Input
const { Title, Text } = Typography
const { Option } = Select

function WordHelper() {
  // 基礎狀態
  const [words, setWords] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [config, setConfig] = useState(null)
  const [error, setError] = useState('')
  
  // OCR 相關狀態
  const [ocrWords, setOcrWords] = useState([])
  const [selectedWords, setSelectedWords] = useState(new Set())
  const [uploadedImage, setUploadedImage] = useState(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('manual')

  // 新增功能狀態
  const [searchHistory, setSearchHistory] = useState([])
  const [favoriteWords, setFavoriteWords] = useState([])
  const [wordBooks, setWordBooks] = useState([])
  const [selectedWordBook, setSelectedWordBook] = useState(null)
  const [showAddToBookModal, setShowAddToBookModal] = useState(false)
  const [currentWordForBook, setCurrentWordForBook] = useState(null)
  const [recentSearches, setRecentSearches] = useState([])
  const [popularSuggestions, setPopularSuggestions] = useState([])

  // 獲取初始數據
  const fetchInitialData = async () => {
    try {
      await Promise.all([
        fetchConfig(),
        fetchSearchHistory(),
        fetchFavoriteWords(),
        fetchWordBooks(),
        fetchPopularSuggestions()
      ])
    } catch (error) {
      console.error('Failed to fetch initial data:', error)
    }
  }

  // 獲取當前配置
  const fetchConfig = async () => {
    try {
      const response = await backendApi.get('/chat/model_config')
      setConfig(response.data)
    } catch (err) {
      console.error('Failed to fetch config:', err)
    }
  }

  // 獲取搜索歷史
  const fetchSearchHistory = async () => {
    try {
      const recentHistory = await wordHistoryService.getRecentHistory(10)
      const formattedHistory = recentHistory.records?.map(record => ({
        word: record.word,
        timestamp: record.queried_at,
        source: 'search' // 可根據實際情況調整
      })) || []
      
      setSearchHistory(formattedHistory)
      setRecentSearches(formattedHistory.slice(0, 5))
    } catch (error) {
      console.error('載入搜尋歷史失敗:', error)
      setSearchHistory([])
      setRecentSearches([])
    }
  }

  // 獲取收藏單字
  const fetchFavoriteWords = async () => {
    try {
      const favorites = await wordHistoryService.getFavorites(1, 10)
      const formattedFavorites = favorites.favorites?.map(fav => ({
        word: fav.word,
        meaning: fav.translation,
        phonetic: fav.pronunciation || ''
      })) || []
      setFavoriteWords(formattedFavorites)
    } catch (error) {
      console.error('載入收藏單字失敗:', error)
      setFavoriteWords([])
    }
  }

  // 獲取單字本列表
  const fetchWordBooks = async () => {
    try {
      const wordBooksData = await wordBookService.getWordBooks(1, 20)
      const formattedBooks = wordBooksData.wordbooks?.map(book => ({
        id: book.id,
        name: book.name,
        wordCount: book.word_count || 0,
        description: book.description || ''
      })) || []
      setWordBooks(formattedBooks)
    } catch (error) {
      console.error('載入單字本失敗:', error)
      setWordBooks([])
    }
  }

  // 獲取熱門建議
  const fetchPopularSuggestions = async () => {
    try {
      const popular = await wordService.getPopularWords(8)
      const popularWords = popular.map(word => word.word) || []
      setPopularSuggestions(popularWords)
    } catch (error) {
      console.error('載入熱門建議失敗:', error)
      setPopularSuggestions([])
    }
  }

  // 查詢單字（增強版）
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!words.trim()) return

    setLoading(true)
    setError('')
    
    try {
      const wordList = words.split(/[,\s]+/).filter(word => word.trim())
      const response = await backendApi.post('/chat', { words: wordList })
      console.log('API Response:', response.data)
      setResults(response.data.response || [])
      
      // 更新搜索歷史
      await updateSearchHistory(wordList)
      
      // 更新學習統計
      await updateLearningStats(wordList)
      
    } catch (err) {
      console.error('Chat API Error:', err)
      if (err.response?.data?.detail) {
        setError(err.response.data.detail)
      } else {
        setError('網路錯誤，請檢查後端服務是否啟動')
      }
    } finally {
      setLoading(false)
    }
  }

  // 更新搜索歷史
  const updateSearchHistory = async (wordList) => {
    try {
      const newHistory = wordList.map(word => ({
        word,
        timestamp: new Date().toISOString(),
        source: 'manual'
      }))
      setSearchHistory(prev => [...newHistory, ...prev].slice(0, 20))
      setRecentSearches(prev => [...newHistory, ...prev].slice(0, 5))
    } catch (error) {
      console.error('Failed to update search history:', error)
    }
  }

  // 收藏功能
  const handleToggleFavorite = async (word) => {
    try {
      const isFavorited = favoriteWords.some(fav => fav.word === word.word)
      
      if (isFavorited) {
        setFavoriteWords(prev => prev.filter(fav => fav.word !== word.word))
        message.success('已取消收藏')
      } else {
        setFavoriteWords(prev => [...prev, word])
        message.success('已添加到收藏')
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
      message.error('操作失敗')
    }
  }

  // 顯示添加到單字本的模態框
  const showAddToBookModalHandler = (word) => {
    setCurrentWordForBook(word)
    setShowAddToBookModal(true)
  }

  // 添加到單字本功能
  const handleAddToWordBook = async () => {
    if (!selectedWordBook || !currentWordForBook) return
    
    try {
      // 這裡會調用 API
      message.success(`已添加到單字本「${wordBooks.find(book => book.id === selectedWordBook)?.name}」`)
      setShowAddToBookModal(false)
      setCurrentWordForBook(null)
      setSelectedWordBook(null)
    } catch (error) {
      console.error('Failed to add to word book:', error)
      message.error('添加失敗')
    }
  }

  // 更新學習統計
  const updateLearningStats = async (wordList) => {
    try {
      console.log('Updating learning stats for:', wordList)
    } catch (error) {
      console.error('Failed to update learning stats:', error)
    }
  }

  // 切換模型
  const switchModel = async (provider, apiKey = '') => {
    try {
      await backendApi.post('/chat/switch_model', { 
        provider: provider,
        api_key: apiKey || undefined
      })
      await fetchConfig()
      message.success(`已成功切換到 ${provider.toUpperCase()} 模型`)
    } catch (err) {
      const errorMessage = err.response?.data?.detail || '切換模型失敗'
      message.error(`切換失敗: ${errorMessage}`)
    }
  }

  // 清除結果
  const clearResults = () => {
    setResults([])
    setWords('')
    setError('')
  }

  // OCR 圖片上傳
  const handleImageUpload = async (file) => {
    if (!file.type.startsWith('image/')) {
      message.error('請選擇圖片文件')
      return false
    }

    setOcrLoading(true)
    setError('')
    setUploadedImage(URL.createObjectURL(file))

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await backendApi.post('/ocr', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setOcrWords(response.data.words)
      setSelectedWords(new Set())
      message.success('圖片識別成功')
    } catch (err) {
      const errorMessage = err.response?.data?.detail || '圖片識別失敗'
      setError(errorMessage)
      message.error(errorMessage)
    } finally {
      setOcrLoading(false)
    }
    
    return false // 阻止自動上傳
  }

  // 切換單字選擇狀態
  const toggleWordSelection = (word) => {
    const newSelected = new Set(selectedWords)
    if (newSelected.has(word)) {
      newSelected.delete(word)
    } else {
      newSelected.add(word)
    }
    setSelectedWords(newSelected)
  }

  // 查詢選中的單字
  const querySelectedWords = async () => {
    if (selectedWords.size === 0) {
      message.warning('請先選擇要查詢的單字')
      return
    }

    const selectedWordList = Array.from(selectedWords)
    setWords(selectedWordList.join(' '))
    setActiveTab('manual')
    
    // 觸發查詢
    setLoading(true)
    try {
      const response = await backendApi.post('/chat', { words: selectedWordList })
      setResults(response.data.response || [])
      await updateSearchHistory(selectedWordList)
    } catch (err) {
      setError(err.response?.data?.detail || '查詢失敗')
    } finally {
      setLoading(false)
    }
  }

  // 檢查單字是否已收藏
  const isWordFavorited = (word) => {
    return favoriteWords.some(fav => fav.word === word.word)
  }

  // 快速搜索歷史記錄中的單字
  const quickSearchFromHistory = (word) => {
    setWords(word)
    setActiveTab('manual')
  }

  // 組件載入時獲取初始數據
  useEffect(() => {
    fetchInitialData()
  }, [])

  return (
    <div className="word-helper-page" style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <Title level={2}>
          🔤 智能單字助手
        </Title>
        <Text type="secondary">
          AI 驅動的智能單字學習助手，支持文字輸入和 OCR 圖片識別
        </Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* 左側：搜索區域 */}
        <Col xs={24} lg={16}>
          <Card title="搜索單字" style={{ marginBottom: '24px' }}>
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab}
              items={[
                {
                  key: 'manual',
                  label: (
                    <span>
                      <SearchOutlined />
                      文字輸入
                    </span>
                  ),
                  children: (
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <form onSubmit={handleSubmit}>
                        <Space.Compact style={{ width: '100%' }}>
                          <TextArea
                            value={words}
                            onChange={(e) => setWords(e.target.value)}
                            placeholder="輸入要查詢的單字，多個單字請用空格或逗號分隔..."
                            rows={3}
                            style={{ resize: 'none' }}
                          />
                        </Space.Compact>
                        <div style={{ marginTop: '12px' }}>
                          <Space>
                            <Button 
                              type="primary" 
                              htmlType="submit" 
                              loading={loading}
                              icon={<SearchOutlined />}
                            >
                              查詢單字
                            </Button>
                            <Button 
                              onClick={clearResults}
                              icon={<ClearOutlined />}
                            >
                              清除
                            </Button>
                          </Space>
                        </div>
                      </form>
                      
                      {/* 快速建議 */}
                      {popularSuggestions.length > 0 && (
                        <div>
                          <Text strong>熱門建議：</Text>
                          <div style={{ marginTop: '8px' }}>
                            {popularSuggestions.map(word => (
                              <Tag 
                                key={word}
                                style={{ cursor: 'pointer', marginBottom: '4px' }}
                                onClick={() => setWords(word)}
                              >
                                {word}
                              </Tag>
                            ))}
                          </div>
                        </div>
                      )}
                    </Space>
                  )
                },
                {
                  key: 'ocr',
                  label: (
                    <span>
                      <CameraOutlined />
                      圖片識別
                    </span>
                  ),
                  children: (
                    <div>
                      <Upload.Dragger
                        accept="image/*"
                        beforeUpload={handleImageUpload}
                        showUploadList={false}
                        disabled={ocrLoading}
                      >
                        <div style={{ padding: '40px 0' }}>
                          <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
                          <p style={{ marginTop: '16px', fontSize: '16px' }}>
                            點擊或拖拽圖片到此區域上傳
                          </p>
                          <p style={{ color: '#999' }}>
                            支持 JPG、PNG、GIF 等格式
                          </p>
                        </div>
                      </Upload.Dragger>

                      {uploadedImage && (
                        <div style={{ marginTop: '16px', textAlign: 'center' }}>
                          <Image
                            src={uploadedImage}
                            alt="Uploaded"
                            style={{ maxHeight: '200px' }}
                          />
                        </div>
                      )}

                      {ocrLoading && (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                          <Spin size="large" />
                          <p style={{ marginTop: '16px' }}>正在識別圖片中的文字...</p>
                        </div>
                      )}

                      {ocrWords.length > 0 && (
                        <div style={{ marginTop: '16px' }}>
                          <div style={{ marginBottom: '12px' }}>
                            <Text strong>識別結果：</Text>
                            <Button 
                              type="primary" 
                              size="small" 
                              style={{ marginLeft: '12px' }}
                              onClick={querySelectedWords}
                              disabled={selectedWords.size === 0}
                            >
                              查詢選中的單字 ({selectedWords.size})
                            </Button>
                          </div>
                          <div>
                            {ocrWords.map((word, index) => (
                              <Tag
                                key={index}
                                color={selectedWords.has(word) ? 'blue' : 'default'}
                                style={{ 
                                  cursor: 'pointer', 
                                  marginBottom: '8px',
                                  fontSize: '14px',
                                  padding: '4px 8px'
                                }}
                                onClick={() => toggleWordSelection(word)}
                              >
                                {word}
                              </Tag>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </Card>

          {/* 查詢結果 */}
          {error && (
            <Card style={{ marginBottom: '24px', borderColor: '#ff4d4f' }}>
              <Text type="danger">{error}</Text>
            </Card>
          )}

          {results.length > 0 && (
            <Card title="查詢結果" style={{ marginBottom: '24px' }}>
              <List
                dataSource={results}
                renderItem={(item, index) => (
                  <List.Item key={index}>
                    <div style={{ width: '100%' }}>
                      <Card size="small" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <Title level={4} style={{ margin: 0, marginBottom: '8px', color: '#1890ff' }}>
                              {item.word}
                            </Title>
                            {item.phonetic && (
                              <Text type="secondary" style={{ fontSize: '14px' }}>
                                {item.phonetic}
                              </Text>
                            )}
                            <div style={{ marginTop: '12px' }}>
                              <Text strong>釋義：</Text>
                              <div style={{ marginTop: '4px' }}>
                                {typeof item.meaning === 'string' ? (
                                  <Text>{item.meaning}</Text>
                                ) : (
                                  <div>
                                    {Object.entries(item.meaning || {}).map(([type, meaning]) => (
                                      <div key={type} style={{ marginBottom: '4px' }}>
                                        <Tag color="blue">{type}</Tag>
                                        <Text>{meaning}</Text>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            {item.example && (
                              <div style={{ marginTop: '12px' }}>
                                <Text strong>例句：</Text>
                                <div style={{ 
                                  marginTop: '4px', 
                                  padding: '8px', 
                                  background: '#f5f5f5', 
                                  borderRadius: '4px',
                                  fontStyle: 'italic'
                                }}>
                                  {item.example}
                                </div>
                              </div>
                            )}
                          </div>
                          <div style={{ marginLeft: '16px' }}>
                            <Space direction="vertical">
                              <Tooltip title={isWordFavorited(item) ? "取消收藏" : "添加收藏"}>
                                <Button
                                  type="text"
                                  icon={isWordFavorited(item) ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                                  onClick={() => handleToggleFavorite(item)}
                                />
                              </Tooltip>
                              <Tooltip title="添加到單字本">
                                <Button
                                  type="text"
                                  icon={<BookOutlined />}
                                  onClick={() => showAddToBookModalHandler(item)}
                                />
                              </Tooltip>
                            </Space>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </List.Item>
                )}
              />
            </Card>
          )}
        </Col>

        {/* 右側：輔助功能 */}
        <Col xs={24} lg={8}>
          {/* 最近搜索 */}
          <Card title="最近搜索" size="small" style={{ marginBottom: '16px' }}>
            {recentSearches.length > 0 ? (
              <List
                size="small"
                dataSource={recentSearches}
                renderItem={(item) => (
                  <List.Item
                    style={{ cursor: 'pointer', padding: '4px 0' }}
                    onClick={() => quickSearchFromHistory(item.word)}
                  >
                    <Space>
                      <HistoryOutlined style={{ color: '#999' }} />
                      <Text>{item.word}</Text>
                      <Tag size="small" color={item.source === 'manual' ? 'blue' : 'green'}>
                        {item.source === 'manual' ? '手動' : 'OCR'}
                      </Tag>
                    </Space>
                  </List.Item>
                )}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暫無搜索記錄" />
            )}
          </Card>

          {/* 收藏單字 */}
          <Card title="收藏單字" size="small" style={{ marginBottom: '16px' }}>
            {favoriteWords.length > 0 ? (
              <List
                size="small"
                dataSource={favoriteWords.slice(0, 5)}
                renderItem={(item) => (
                  <List.Item style={{ padding: '4px 0' }}>
                    <Space>
                      <StarFilled style={{ color: '#faad14' }} />
                      <div>
                        <Text strong>{item.word}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {item.meaning}
                        </Text>
                      </div>
                    </Space>
                  </List.Item>
                )}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暫無收藏單字" />
            )}
          </Card>

          {/* 我的單字本 */}
          <Card title="我的單字本" size="small">
            {wordBooks.length > 0 ? (
              <List
                size="small"
                dataSource={wordBooks}
                renderItem={(item) => (
                  <List.Item style={{ padding: '4px 0' }}>
                    <Space>
                      <BookOutlined style={{ color: '#1890ff' }} />
                      <div>
                        <Text strong>{item.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {item.wordCount} 個單字
                        </Text>
                      </div>
                    </Space>
                  </List.Item>
                )}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暫無單字本" />
            )}
          </Card>
        </Col>
      </Row>

      {/* 添加到單字本的模態框 */}
      <Modal
        title="添加到單字本"
        open={showAddToBookModal}
        onOk={handleAddToWordBook}
        onCancel={() => {
          setShowAddToBookModal(false)
          setCurrentWordForBook(null)
          setSelectedWordBook(null)
        }}
        okText="添加"
        cancelText="取消"
      >
        {currentWordForBook && (
          <div style={{ marginBottom: '16px' }}>
            <Text>將單字 「<Text strong>{currentWordForBook.word}</Text>」 添加到：</Text>
          </div>
        )}
        <Select
          style={{ width: '100%' }}
          placeholder="選擇單字本"
          value={selectedWordBook}
          onChange={setSelectedWordBook}
        >
          {wordBooks.map(book => (
            <Option key={book.id} value={book.id}>
              {book.name} ({book.wordCount} 個單字)
            </Option>
          ))}
        </Select>
        {wordBooks.length === 0 && (
          <div style={{ marginTop: '8px' }}>
            <Text type="secondary">您還沒有創建任何單字本</Text>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default WordHelper
