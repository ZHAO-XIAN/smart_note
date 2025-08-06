import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Tabs, 
  Button, 
  Input, 
  Space, 
  Upload, 
  Image, 
  Spin, 
  Tag, 
  Typography, 
  Row, 
  Col,
  Alert,
  App,
  List,
  Avatar,
  Modal,
  Select,
  Tooltip,
  Badge,
  Divider,
  Empty,
  Collapse
} from 'antd'
import { 
  SearchOutlined, 
  CameraOutlined, 
  UploadOutlined, 
  ClearOutlined,
  HistoryOutlined,
  StarOutlined,
  StarFilled,
  BookOutlined,
  HeartOutlined,
  HeartFilled,
  RiseOutlined,
  AudioOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined
} from '@ant-design/icons'
import backendApi from '../services/axiosInstance'
import { useWord } from '../contexts/WordContext'

const { TextArea } = Input
const { Title, Text } = Typography
const { Panel } = Collapse
const { Option } = Select

// 組件：搜索歷史卡片
const SearchHistoryCard = ({ searchHistory, onQuickSearch }) => {
  const recentSearches = searchHistory && Array.isArray(searchHistory) ? searchHistory.slice(0, 8) : []

  return (
    <Card 
      title={
        <span>
          <HistoryOutlined style={{ marginRight: '8px' }} />
          搜索歷史
        </span>
      } 
      size="small"
      extra={
        <Text type="secondary" style={{ fontSize: '12px' }}>
          最近 {recentSearches.length} 次
        </Text>
      }
    >
      {recentSearches.length > 0 ? (
        <div>
          {recentSearches.map((item, index) => (
            <Tag
              key={index}
              style={{ 
                cursor: 'pointer', 
                marginBottom: '8px',
                display: 'inline-block',
                maxWidth: '120px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
              onClick={() => onQuickSearch(item.words)}
            >
              {item.words}
            </Tag>
          ))}
        </div>
      ) : (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE} 
          description="暫無搜索歷史"
          style={{ margin: '12px 0' }}
        />
      )}
    </Card>
  )
}

// 組件：收藏單字卡片
const FavoriteWordsCard = ({ favoriteWords, onToggleFavorite }) => {
  const safeWords = favoriteWords && Array.isArray(favoriteWords) ? favoriteWords : []
  const recentFavorites = safeWords.slice(0, 6)

  return (
    <Card 
      title={
        <span>
          <StarFilled style={{ marginRight: '8px', color: '#faad14' }} />
          收藏單字
        </span>
      } 
      size="small"
      extra={
        <Text type="secondary" style={{ fontSize: '12px' }}>
          共 {safeWords.length} 個
        </Text>
      }
    >
      {recentFavorites.length > 0 ? (
        <div>
          {recentFavorites.map((word, index) => (
            <div 
              key={index}
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '4px 0',
                borderBottom: index < recentFavorites.length - 1 ? '1px solid #f0f0f0' : 'none'
              }}
            >
              <Text strong style={{ fontSize: '14px' }}>{word.word}</Text>
              <Button
                type="text"
                size="small"
                icon={<StarFilled style={{ color: '#faad14' }} />}
                onClick={() => onToggleFavorite(word)}
              />
            </div>
          ))}
        </div>
      ) : (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE} 
          description="暫無收藏單字"
          style={{ margin: '12px 0' }}
        />
      )}
    </Card>
  )
}

// 組件：單字本快速訪問
const WordBooksCard = ({ wordBooks }) => {
  const safeWordBooks = wordBooks && Array.isArray(wordBooks) ? wordBooks : []
  
  return (
    <Card 
      title={
        <span>
          <BookOutlined style={{ marginRight: '8px' }} />
          我的單字本
        </span>
      } 
      size="small"
    >
      {safeWordBooks.length > 0 ? (
        <List
          size="small"
          dataSource={safeWordBooks.slice(0, 3)}
          renderItem={(book) => (
            <List.Item style={{ padding: '8px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Text>{book.name}</Text>
                <Badge count={book.totalWords || book.wordCount || 0} style={{ backgroundColor: '#52c41a' }} />
              </div>
            </List.Item>
          )}
        />
      ) : (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE} 
          description="暫無單字本"
          style={{ margin: '12px 0' }}
        />
      )}
    </Card>
  )
}

function WordHelper() {
  // 使用 antd App 的 message hook
  const { message } = App.useApp()
  
  // 基本狀態
  const [words, setWords] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // 標籤頁狀態
  const [activeTab, setActiveTab] = useState('manual')
  
  // OCR 相關狀態
  const [ocrWords, setOcrWords] = useState([])
  const [selectedWords, setSelectedWords] = useState(new Set())
  const [ocrLoading, setOcrLoading] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)
  
  // 配置和數據狀態
  const [config, setConfig] = useState(null)
  const [popularSuggestions] = useState(['hello', 'world', 'learn', 'study', 'language'])
  
  // 添加到單字本的狀態
  const [showAddToBookModal, setShowAddToBookModal] = useState(false)
  const [currentWordForBook, setCurrentWordForBook] = useState(null)
  const [selectedWordBook, setSelectedWordBook] = useState(null)
  
  // API Key 輸入狀態
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [pendingProvider, setPendingProvider] = useState(null)
  const [apiKey, setApiKey] = useState('')
  
  // 使用 WordContext
  const { 
    wordBooks,
    favoriteWords,
    searchHistory,
    toggleFavorite: contextToggleFavorite, 
    addToSearchHistory: contextAddToSearchHistory,
    addToWordBook: contextAddToWordBook,
    loadWordBooks,
    loadFavoriteWords,
    loadSearchHistory
  } = useWord()

  // 獲取配置信息
  const fetchConfig = async () => {
    try {
      const response = await backendApi.get('/chat/model_config')
      setConfig(response.data)
    } catch (err) {
      console.error('Failed to fetch config:', err)
    }
  }

  // 獲取初始數據
  const fetchInitialData = async () => {
    await Promise.all([
      fetchConfig(),
      loadSearchHistory(),
      loadFavoriteWords(),
      loadWordBooks()
    ])
  }

  // 更新搜索歷史
  const updateSearchHistory = async (wordList) => {
    try {
      if (contextAddToSearchHistory && typeof contextAddToSearchHistory === 'function') {
        await contextAddToSearchHistory(wordList.join(' '))
      }
    } catch (error) {
      console.error('Failed to update search history:', error)
    }
  }

  // 處理表單提交
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!words.trim()) {
      message.warning('請輸入要查詢的單字')
      return
    }

    setLoading(true)
    setError('')
    setResults([])

    try {
      const wordList = words.split(/[\s,]+/).filter(word => word.trim())
      
      // 獲取認證 token
      const token = localStorage.getItem('token')
      
      // 查詢單字並記錄到歷史
      const response = await backendApi.post('/chat', 
        { words: wordList },
        token ? {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        } : {}
      )
      
      // 解析結構化的 WordResponse 數據
      const structuredResults = response.data.response || []
      
      // 處理結構化回應
      const processedResults = structuredResults.map(wordData => {
        // 如果是結構化數據，直接使用
        if (wordData.word && wordData.translation) {
          return {
            word: wordData.word,
            translation: wordData.translation,
            pronunciation: wordData.pronunciation || '',
            example_sentence: wordData.example_sentence || '',
            synonyms: wordData.synonyms || [],
            response: `${wordData.translation}\n\n${wordData.example_sentence ? `例句：${wordData.example_sentence}` : ''}${wordData.pronunciation ? `\n發音：${wordData.pronunciation}` : ''}${wordData.synonyms && wordData.synonyms.length > 0 ? `\n同義詞：${wordData.synonyms.join(', ')}` : ''}`,
            raw_response: wordData
          }
        }
        // 向後兼容：如果是字串格式，嘗試解析
        else if (typeof wordData === 'string') {
          return parseWordResponse(wordData)
        }
        return wordData
      })
      
      setResults(processedResults)
      
      // 如果用戶已登入，記錄查詢歷史
      if (token) {
        await recordWordHistory(wordList, processedResults)
      }
      
      await updateSearchHistory(wordList)
      
    } catch (err) {
      const errorMessage = err.response?.data?.detail || '查詢失敗，請稍後再試'
      setError(errorMessage)
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // 記錄單字查詢歷史
  const recordWordHistory = async (wordList, results) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return
      
      for (let i = 0; i < wordList.length && i < results.length; i++) {
        const word = wordList[i]
        const result = results[i]
        
        const historyData = {
          word: word,
          translation: result.translation || '',
          pronunciation: result.pronunciation || '',
          example_sentence: result.example_sentence || '',
          synonyms: result.synonyms || [],
          ai_response: result.response || ''
        }
        
        await backendApi.post('/history/words', historyData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      }
    } catch (error) {
      console.error('Failed to record word history:', error)
      // 不顯示錯誤給用戶，因為這不是核心功能
    }
  }

  // 解析傳統格式的單字回應（向後兼容）
  const parseWordResponse = (response) => {
    try {
      const lines = response.split('\n').filter(line => line.trim())
      let word = '', translation = '', pronunciation = '', example_sentence = '', synonyms = []
      
      for (const line of lines) {
        if (line.includes('：') || line.includes(':')) {
          const [key, ...valueParts] = line.split(/[：:]/);
          const value = valueParts.join(':').trim()
          
          if (key.includes('單字') || key.includes('word')) {
            word = value
          } else if (key.includes('翻譯') || key.includes('translation')) {
            translation = value
          } else if (key.includes('發音') || key.includes('pronunciation')) {
            pronunciation = value
          } else if (key.includes('例句') || key.includes('example')) {
            example_sentence = value
          } else if (key.includes('同義詞') || key.includes('synonym')) {
            synonyms = value.split(/[,，]/).map(s => s.trim()).filter(s => s)
          }
        }
      }
      
      return {
        word: word || '',
        translation: translation || lines[0] || '',
        pronunciation,
        example_sentence,
        synonyms,
        response
      }
    } catch (error) {
      console.error('Failed to parse word response:', error)
      return {
        word: '',
        translation: response,
        pronunciation: '',
        example_sentence: '',
        synonyms: [],
        response
      }
    }
  }

  // 收藏功能
  const toggleFavorite = async (word) => {
    try {
      if (contextToggleFavorite && typeof contextToggleFavorite === 'function') {
        const isCurrentlyFavorited = isWordFavorited(word)
        const result = await contextToggleFavorite(word)
        
        if (result) {
          message.success(
            isCurrentlyFavorited ? '已取消收藏' : '已添加到收藏'
          )
        }
      } else {
        message.error('收藏功能暫時不可用')
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
      
      // 處理重複收藏的特殊錯誤
      if (error.isDuplicate) {
        message.warning(error.message || '該單字已在收藏清單中')
        return
      }
      
      // 處理其他 400 錯誤（重複收藏）
      if (error.response && error.response.status === 400) {
        const errorDetail = error.response.data?.detail || error.response.data?.message || ''
        if (errorDetail.includes('已在收藏清單中') || errorDetail.includes('already in favorites')) {
          message.warning('該單字已在收藏清單中')
          return
        }
      }
      
      message.error('操作失敗')
    }
  }

  // 處理模型切換
  const handleModelChange = async (provider) => {
    // 如果是 OpenAI 或 Claude，需要 API Key
    if (provider === 'openai' || provider === 'claude') {
      setPendingProvider(provider)
      setShowApiKeyModal(true)
      return
    }
    
    // 對於 Gemini 和 Groq，直接切換
    try {
      setLoading(true)
      message.loading('正在切換模型...', 0)
      
      const response = await backendApi.post('/chat/switch_model', {
        provider: provider
      })
      
      if (response.data) {
        await fetchConfig() // 重新獲取配置
        message.destroy()
        message.success(`已切換到 ${provider.toUpperCase()} 模型`)
      }
    } catch (error) {
      message.destroy()
      console.error('Failed to change model:', error)
      message.error('切換模型失敗')
    } finally {
      setLoading(false)
    }
  }

  // 處理 API Key 提交
  const handleApiKeySubmit = async () => {
    if (!apiKey.trim()) {
      message.error('請輸入 API Key')
      return
    }
    
    try {
      setLoading(true)
      message.loading(`正在切換到 ${pendingProvider.toUpperCase()} 模型...`, 0)
      
      const response = await backendApi.post('/chat/switch_model', {
        provider: pendingProvider,
        api_key: apiKey.trim()
      })
      
      if (response.data) {
        await fetchConfig() // 重新獲取配置
        message.destroy()
        message.success(`已切換到 ${pendingProvider.toUpperCase()} 模型`)
        setShowApiKeyModal(false)
        setApiKey('')
        setPendingProvider(null)
      }
    } catch (error) {
      message.destroy()
      console.error('Failed to change model:', error)
      const errorMessage = error.response?.data?.detail || '切換模型失敗'
      message.error(`切換失敗: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  // 取消 API Key 輸入
  const handleApiKeyCancel = () => {
    setShowApiKeyModal(false)
    setApiKey('')
    setPendingProvider(null)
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
      if (contextAddToWordBook && typeof contextAddToWordBook === 'function') {
        // 使用結構化數據，符合 WordBookEntryCreate schema
        const wordData = {
          word: currentWordForBook.word || '',
          translation: currentWordForBook.translation || currentWordForBook.response?.split('\n')[0] || '',
          example_sentence: currentWordForBook.example_sentence || '',
          pronunciation: currentWordForBook.pronunciation || '',
          synonyms: Array.isArray(currentWordForBook.synonyms) ? currentWordForBook.synonyms : [],
          notes: currentWordForBook.response || '',
          mastery_level: 1
        }
        
        await contextAddToWordBook(selectedWordBook, wordData)
        
        const safeWordBooks = wordBooks && Array.isArray(wordBooks) ? wordBooks : []
        const selectedBook = safeWordBooks.find(book => book.id === selectedWordBook)
        message.success(`已成功添加到單字本「${selectedBook?.name || '未知單字本'}」`)
      } else {
        message.error('添加功能暫時不可用')
      }
      
      setShowAddToBookModal(false)
      setCurrentWordForBook(null)
      setSelectedWordBook(null)
    } catch (error) {
      console.error('Failed to add to word book:', error)
      
      // 處理具體的錯誤消息
      let errorMessage = '添加失敗'
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || error.response.data.detail || errorMessage
      } else if (error.message) {
        errorMessage = error.message
      }
      
      message.error(errorMessage)
    }
  }

  // 更新學習統計（已集成到 recordWordHistory 中）
  const updateLearningStats = async (wordList) => {
    try {
      // 這個功能已經整合到 recordWordHistory 中
      // 保留這個函數是為了向後兼容
      console.log('Learning stats updated through word history recording')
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
    setError('')
    setResults([])
    
    try {
      // 獲取認證 token
      const token = localStorage.getItem('token')
      
      const response = await backendApi.post('/chat', 
        { words: selectedWordList },
        token ? {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        } : {}
      )
      
      // 解析結構化的 WordResponse 數據
      const structuredResults = response.data.response || []
      
      // 處理結構化回應
      const processedResults = structuredResults.map(wordData => {
        // 如果是結構化數據，直接使用
        if (wordData.word && wordData.translation) {
          return {
            word: wordData.word,
            translation: wordData.translation,
            pronunciation: wordData.pronunciation || '',
            example_sentence: wordData.example_sentence || '',
            synonyms: wordData.synonyms || [],
            response: `${wordData.translation}\n\n${wordData.example_sentence ? `例句：${wordData.example_sentence}` : ''}${wordData.pronunciation ? `\n發音：${wordData.pronunciation}` : ''}${wordData.synonyms && wordData.synonyms.length > 0 ? `\n同義詞：${wordData.synonyms.join(', ')}` : ''}`,
            raw_response: wordData
          }
        }
        // 向後兼容：如果是字串格式，嘗試解析
        else if (typeof wordData === 'string') {
          return parseWordResponse(wordData)
        }
        return wordData
      })
      
      setResults(processedResults)
      
      // 如果用戶已登入，記錄查詢歷史
      if (token) {
        await recordWordHistory(selectedWordList, processedResults)
      }
      
      await updateSearchHistory(selectedWordList)
      
    } catch (err) {
      const errorMessage = err.response?.data?.detail || '查詢失敗'
      setError(errorMessage)
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // 檢查單字是否已收藏
  const isWordFavorited = (word) => {
    if (!favoriteWords || !Array.isArray(favoriteWords)) {
      return false
    }
    // 支持傳入字符串或對象
    const wordText = typeof word === 'string' ? word : (word.word || word)
    return favoriteWords.some(fav => fav.word === wordText)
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          
          {/* 模型切換按鈕組 */}
          {config && config.available_providers && config.available_providers.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <Button.Group>
                {config.available_providers.map(provider => (
                  <Button
                    key={provider}
                    type={config.current_provider === provider ? 'primary' : 'default'}
                    size="small"
                    onClick={() => handleModelChange(provider)}
                    loading={loading && config.current_provider !== provider}
                  >
                    {provider.toUpperCase()}
                  </Button>
                ))}
              </Button.Group>
            </div>
          )}
        </div>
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
                                  userSelect: 'none'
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

          {/* 錯誤顯示 */}
          {error && (
            <Alert
              message="查詢錯誤"
              description={error}
              type="error"
              style={{ marginBottom: '24px' }}
              showIcon
            />
          )}

          {/* 結果顯示 */}
          {results.length > 0 && (
            <Card title="查詢結果" style={{ marginBottom: '24px' }}>
              <List
                dataSource={results}
                renderItem={(item, index) => (
                  <List.Item
                    key={index}
                    style={{ 
                      background: '#fafafa', 
                      marginBottom: '16px', 
                      borderRadius: '8px',
                      padding: '16px'
                    }}
                    actions={[
                      <Tooltip title={isWordFavorited(item) ? "取消收藏" : "添加收藏"}>
                        <Button 
                          type="text" 
                          icon={isWordFavorited(item) ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                          onClick={() => toggleFavorite({
                            word: item.word || '',
                            translation: item.translation || item.response?.split('\n')[0] || '',
                            ex_sentence: item.example_sentence || '',
                            similar_words: item.synonyms || []
                          })}
                        />
                      </Tooltip>,
                      <Tooltip title="添加到單字本">
                        <Button 
                          type="text" 
                          icon={<BookOutlined />}
                          onClick={() => showAddToBookModalHandler({
                            word: item.word || '',
                            translation: item.translation || item.response?.split('\n')[0] || '',
                            pronunciation: item.pronunciation || '',
                            example_sentence: item.example_sentence || '',
                            synonyms: item.synonyms || []
                          })}
                        />
                      </Tooltip>,
                      <Tooltip title="發音">
                        <Button 
                          type="text" 
                          icon={<AudioOutlined />}
                          onClick={() => {
                            if ('speechSynthesis' in window) {
                              const utterance = new SpeechSynthesisUtterance(item.word || '')
                              utterance.lang = 'en-US'
                              speechSynthesis.speak(utterance)
                            }
                          }}
                        />
                      </Tooltip>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<Avatar style={{ backgroundColor: '#1890ff' }}>{(item.word || '?')[0]?.toUpperCase()}</Avatar>}
                      title={<Text strong style={{ fontSize: '18px' }}>{item.word || '未知單字'}</Text>}
                      description={
                        <div>
                          {/* 翻譯 */}
                          {item.translation && (
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>翻譯：</Text>
                              <Text>{item.translation}</Text>
                            </div>
                          )}
                          
                          {/* 發音 */}
                          {item.pronunciation && (
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>發音：</Text>
                              <Text code>{item.pronunciation}</Text>
                            </div>
                          )}
                          
                          {/* 例句 */}
                          {item.example_sentence && (
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>例句：</Text>
                              <Text italic>{item.example_sentence}</Text>
                            </div>
                          )}
                          
                          {/* 同義詞 */}
                          {item.synonyms && Array.isArray(item.synonyms) && item.synonyms.length > 0 && (
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>同義詞：</Text>
                              <div style={{ marginTop: '4px' }}>
                                {item.synonyms.map((synonym, idx) => (
                                  <Tag 
                                    key={idx} 
                                    color="blue" 
                                    style={{ marginBottom: '4px', cursor: 'pointer' }}
                                    onClick={() => {
                                      setWords(synonym)
                                      handleSubmit({ preventDefault: () => {} })
                                    }}
                                  >
                                    {synonym}
                                  </Tag>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* 原始回應（如果有額外內容） */}
                          {item.response && (
                            <div style={{ marginTop: '12px' }}>
                              <Collapse ghost>
                                <Panel header="查看完整回應" key="1">
                                  <div style={{ 
                                    whiteSpace: 'pre-wrap', 
                                    maxHeight: '200px', 
                                    overflow: 'auto',
                                    background: '#f8f9fa',
                                    padding: '12px',
                                    borderRadius: '4px'
                                  }}>
                                    {item.response}
                                  </div>
                                </Panel>
                              </Collapse>
                            </div>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          )}
        </Col>

        {/* 右側：側邊欄 */}
        <Col xs={24} lg={8}>
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {/* 搜索歷史 */}
            <SearchHistoryCard 
              searchHistory={searchHistory}
              onQuickSearch={quickSearchFromHistory}
            />

            {/* 收藏單字 */}
            <FavoriteWordsCard 
              favoriteWords={favoriteWords}
              onToggleFavorite={toggleFavorite}
            />

            {/* 我的單字本 */}
            <WordBooksCard wordBooks={wordBooks} />
          </Space>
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
        okButtonProps={{ disabled: !selectedWordBook }}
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
          {(wordBooks && Array.isArray(wordBooks) ? wordBooks : []).map(book => (
            <Option key={book.id} value={book.id}>
              {book.name} ({book.totalWords || book.wordCount || 0} 個單字)
            </Option>
          ))}
        </Select>
        {(!wordBooks || !Array.isArray(wordBooks) || wordBooks.length === 0) && (
          <div style={{ marginTop: '8px' }}>
            <Text type="secondary">您還沒有創建任何單字本</Text>
          </div>
        )}
      </Modal>

      {/* API Key 輸入模態框 */}
      <Modal
        title={`輸入 ${pendingProvider?.toUpperCase()} API Key`}
        open={showApiKeyModal}
        onOk={handleApiKeySubmit}
        onCancel={handleApiKeyCancel}
        okButtonProps={{ disabled: !apiKey.trim(), loading: loading }}
        cancelButtonProps={{ disabled: loading }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Text>
            為了使用 {pendingProvider?.toUpperCase()} 模型，請輸入您的 API Key：
          </Text>
        </div>
        <Input.Password
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={`請輸入 ${pendingProvider?.toUpperCase()} API Key`}
          onPressEnter={handleApiKeySubmit}
          style={{ marginBottom: '12px' }}
        />
        <div style={{ fontSize: '12px', color: '#666' }}>
          <Text type="secondary">
            {pendingProvider === 'openai' && '您可以在 OpenAI 官網 (platform.openai.com) 獲取 API Key'}
            {pendingProvider === 'claude' && '您可以在 Anthropic 官網 (console.anthropic.com) 獲取 API Key'}
          </Text>
        </div>
      </Modal>
    </div>
  )
}

export default WordHelper
