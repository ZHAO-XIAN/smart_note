// components/word/WordSearchBar.jsx
import React, { useState, useRef, useEffect } from 'react'
import { 
  Input, 
  Button, 
  Space, 
  Dropdown, 
  Tag, 
  Typography,
  Spin,
  List,
  Card
} from 'antd'
import { 
  SearchOutlined, 
  CameraOutlined,
  AudioOutlined,
  HistoryOutlined,
  BookOutlined,
  StarOutlined,
  CloseCircleOutlined
} from '@ant-design/icons'
import { debounce } from 'lodash'

const { Text } = Typography

/**
 * 🔍 單字搜索欄組件
 * 專門為單字查詢設計的搜索組件，支持文本、語音、OCR輸入
 */

const WordSearchBar = ({
  placeholder = '輸入單字或句子進行查詢...',
  onSearch,
  onVoiceSearch,
  onOCRSearch,
  onSuggestionClick,
  showVoice = true,
  showOCR = true,
  showHistory = true,
  showSuggestions = true,
  autoComplete = true,
  debounceMs = 300,
  maxSuggestions = 8,
  maxHistoryItems = 10,
  loading = false,
  size = 'large',
  style = {},
  ...props
}) => {
  const [searchValue, setSearchValue] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wordSearchHistory') || '[]')
    } catch {
      return []
    }
  })
  const [showSuggestionDropdown, setShowSuggestionDropdown] = useState(false)
  const [voiceRecording, setVoiceRecording] = useState(false)
  const [ocrProcessing, setOCRProcessing] = useState(false)
  
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  // 防抖的自動完成搜索
  const debouncedGetSuggestions = debounce(async (value) => {
    if (!value.trim() || !autoComplete) return
    
    try {
      // 這裡調用 API 獲取建議
      // const suggestions = await wordService.getSuggestions(value)
      // setSuggestions(suggestions.slice(0, maxSuggestions))
      
      // 模擬 API 響應
      const mockSuggestions = [
        { word: value, translation: '搜索建議...', type: 'suggestion' }
      ]
      setSuggestions(mockSuggestions)
    } catch (error) {
      console.error('獲取搜索建議失敗:', error)
    }
  }, debounceMs)

  // 處理輸入變化
  const handleInputChange = (e) => {
    const value = e.target.value
    setSearchValue(value)
    
    if (value.trim()) {
      setShowSuggestionDropdown(true)
      debouncedGetSuggestions(value)
    } else {
      setShowSuggestionDropdown(false)
      setSuggestions([])
    }
  }

  // 執行搜索
  const handleSearch = (query = searchValue) => {
    const trimmedQuery = query.trim()
    if (!trimmedQuery) return

    // 添加到搜索歷史
    addToHistory(trimmedQuery)
    
    // 執行搜索回調
    if (onSearch) {
      onSearch(trimmedQuery)
    }

    // 關閉建議下拉框
    setShowSuggestionDropdown(false)
    
    // 清空建議
    setSuggestions([])
  }

  // 添加到搜索歷史
  const addToHistory = (query) => {
    const newHistory = [
      query,
      ...searchHistory.filter(item => item !== query)
    ].slice(0, maxHistoryItems)
    
    setSearchHistory(newHistory)
    localStorage.setItem('wordSearchHistory', JSON.stringify(newHistory))
  }

  // 清除搜索歷史
  const clearHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('wordSearchHistory')
  }

  // 處理語音輸入
  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('您的瀏覽器不支持語音識別功能')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognitionRef.current = new SpeechRecognition()
    
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = false
    recognitionRef.current.lang = 'en-US'

    recognitionRef.current.onstart = () => {
      setVoiceRecording(true)
    }

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setSearchValue(transcript)
      handleSearch(transcript)
      
      if (onVoiceSearch) {
        onVoiceSearch(transcript)
      }
    }

    recognitionRef.current.onerror = (event) => {
      console.error('語音識別錯誤:', event.error)
      setVoiceRecording(false)
    }

    recognitionRef.current.onend = () => {
      setVoiceRecording(false)
    }

    recognitionRef.current.start()
  }

  // 處理 OCR 輸入
  const handleOCRSearch = () => {
    setOCRProcessing(true)
    
    // 創建文件輸入元素
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment' // 優先使用後置攝像頭
    
    input.onchange = async (event) => {
      const file = event.target.files[0]
      if (!file) {
        setOCRProcessing(false)
        return
      }

      try {
        if (onOCRSearch) {
          const result = await onOCRSearch(file)
          if (result) {
            setSearchValue(result)
            handleSearch(result)
          }
        }
      } catch (error) {
        console.error('OCR 處理失敗:', error)
      } finally {
        setOCRProcessing(false)
      }
    }

    input.click()
  }

  // 處理建議點擊
  const handleSuggestionClick = (suggestion) => {
    setSearchValue(suggestion.word)
    handleSearch(suggestion.word)
    
    if (onSuggestionClick) {
      onSuggestionClick(suggestion)
    }
  }

  // 處理歷史項目點擊
  const handleHistoryClick = (historyItem) => {
    setSearchValue(historyItem)
    handleSearch(historyItem)
  }

  // 構建下拉菜單項
  const getDropdownItems = () => {
    const items = []

    // 搜索建議
    if (suggestions.length > 0) {
      items.push({
        key: 'suggestions-header',
        label: (
          <div style={{ padding: '8px 0', fontWeight: 'bold', color: '#8c8c8c' }}>
            <SearchOutlined style={{ marginRight: '8px' }} />
            搜索建議
          </div>
        ),
        disabled: true
      })

      suggestions.forEach((suggestion, index) => {
        items.push({
          key: `suggestion-${index}`,
          label: (
            <div 
              onClick={() => handleSuggestionClick(suggestion)}
              style={{ cursor: 'pointer', padding: '4px 0' }}
            >
              <Space direction="vertical" size="small">
                <Text strong>{suggestion.word}</Text>
                {suggestion.translation && (
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {suggestion.translation}
                  </Text>
                )}
              </Space>
            </div>
          )
        })
      })

      if (searchHistory.length > 0) {
        items.push({ type: 'divider' })
      }
    }

    // 搜索歷史
    if (showHistory && searchHistory.length > 0) {
      items.push({
        key: 'history-header',
        label: (
          <div style={{ 
            padding: '8px 0', 
            fontWeight: 'bold', 
            color: '#8c8c8c',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>
              <HistoryOutlined style={{ marginRight: '8px' }} />
              搜索歷史
            </span>
            <Button 
              type="text" 
              size="small" 
              onClick={clearHistory}
              style={{ fontSize: '12px' }}
            >
              清除
            </Button>
          </div>
        ),
        disabled: true
      })

      searchHistory.slice(0, 5).forEach((item, index) => {
        items.push({
          key: `history-${index}`,
          label: (
            <div 
              onClick={() => handleHistoryClick(item)}
              style={{ cursor: 'pointer', padding: '4px 0' }}
            >
              <Text>{item}</Text>
            </div>
          )
        })
      })
    }

    return items
  }

  return (
    <div style={style}>
      <Space.Compact style={{ width: '100%' }}>
        {/* 主搜索輸入框 */}
        <Dropdown
          menu={{ items: getDropdownItems() }}
          open={showSuggestionDropdown && (suggestions.length > 0 || searchHistory.length > 0)}
          onOpenChange={setShowSuggestionDropdown}
          placement="bottomLeft"
          trigger={['focus']}
        >
          <Input
            ref={inputRef}
            placeholder={placeholder}
            value={searchValue}
            onChange={handleInputChange}
            onPressEnter={() => handleSearch()}
            onFocus={() => setShowSuggestionDropdown(true)}
            onBlur={() => setTimeout(() => setShowSuggestionDropdown(false), 200)}
            size={size}
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            suffix={
              searchValue && (
                <CloseCircleOutlined 
                  style={{ color: '#bfbfbf', cursor: 'pointer' }}
                  onClick={() => {
                    setSearchValue('')
                    setSuggestions([])
                    inputRef.current?.focus()
                  }}
                />
              )
            }
            {...props}
          />
        </Dropdown>

        {/* OCR 按鈕 */}
        {showOCR && (
          <Button 
            icon={ocrProcessing ? <Spin size="small" /> : <CameraOutlined />}
            onClick={handleOCRSearch}
            disabled={ocrProcessing}
            size={size}
            title="拍照識別文字"
          />
        )}

        {/* 語音輸入按鈕 */}
        {showVoice && (
          <Button 
            icon={<AudioOutlined />}
            onClick={handleVoiceSearch}
            disabled={voiceRecording}
            size={size}
            type={voiceRecording ? 'primary' : 'default'}
            title="語音輸入"
            style={{
              color: voiceRecording ? '#fff' : undefined,
              animation: voiceRecording ? 'pulse 1s infinite' : undefined
            }}
          />
        )}

        {/* 搜索按鈕 */}
        <Button 
          type="primary" 
          icon={<SearchOutlined />}
          onClick={() => handleSearch()}
          loading={loading}
          size={size}
        >
          搜索
        </Button>
      </Space.Compact>

      {/* 添加 CSS 動畫 */}
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

// 緊湊版搜索欄
export const CompactWordSearchBar = (props) => (
  <WordSearchBar
    {...props}
    size="default"
    showVoice={false}
    showOCR={false}
    showHistory={false}
    autoComplete={false}
  />
)

export default WordSearchBar
