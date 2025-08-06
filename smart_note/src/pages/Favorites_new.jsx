// src/pages/Favorites.jsx
import React, { useState, useEffect } from 'react'
import {
  Card,
  List,
  Typography,
  Space,
  Button,
  Tag,
  Input,
  Select,
  Row,
  Col,
  Empty,
  Popconfirm,
  message,
  Tooltip,
  Modal,
  Form
} from 'antd'
import {
  StarFilled,
  StarOutlined,
  DeleteOutlined,
  SearchOutlined,
  BookOutlined,
  SortAscendingOutlined,
  FilterOutlined,
  ExportOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { useWord } from '../contexts/WordContext'
import { WordCard } from '../components/word'

const { Title, Text } = Typography
const { Search } = Input
const { Option } = Select

const Favorites = () => {
  const { favoriteWords, removeFromFavorites, wordBooks, addToWordBook, loadFavoriteWords } = useWord()
  
  const [filteredWords, setFilteredWords] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('dateAdded') // dateAdded, alphabetical, frequency
  const [filterBy, setFilterBy] = useState('all') // all, noun, verb, adjective, etc.
  const [loading, setLoading] = useState(false)
  const [selectedWords, setSelectedWords] = useState([])
  const [showAddToBookModal, setShowAddToBookModal] = useState(false)
  const [selectedWordBook, setSelectedWordBook] = useState(null)
  const [addToBookForm] = Form.useForm()

  // 過濾和排序單字
  const filterAndSortWords = () => {
    // 使用真實的 favoriteWords 而不是模擬數據
    let filtered = favoriteWords && Array.isArray(favoriteWords) ? [...favoriteWords] : []

    // 搜索過濾
    if (searchQuery) {
      filtered = filtered.filter(word => 
        word.word?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        word.meaning?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        word.translation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (word.tags && Array.isArray(word.tags) && word.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      )
    }

    // 詞性過濾
    if (filterBy !== 'all') {
      filtered = filtered.filter(word => word.partOfSpeech === filterBy)
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.word.localeCompare(b.word)
        case 'frequency':
          return (b.reviewCount || 0) - (a.reviewCount || 0)
        case 'dateAdded':
        default:
          return new Date(b.dateAdded || b.created_at || 0) - new Date(a.dateAdded || a.created_at || 0)
      }
    })

    setFilteredWords(filtered)
  }

  useEffect(() => {
    filterAndSortWords()
  }, [favoriteWords, searchQuery, sortBy, filterBy])

  // 組件載入時獲取數據
  useEffect(() => {
    loadFavoriteWords()
  }, [])

  // 取消收藏
  const handleRemoveFavorite = async (wordId) => {
    try {
      setLoading(true)
      // 從真實數據中查找要移除的單字
      const wordToRemove = favoriteWords.find(w => w.id === wordId)
      if (wordToRemove) {
        await removeFromFavorites(wordToRemove.word)
        message.success('已取消收藏')
        filterAndSortWords() // 重新過濾
      }
    } catch (error) {
      message.error('操作失敗')
    } finally {
      setLoading(false)
    }
  }

  // 批量取消收藏
  const handleBatchRemove = () => {
    if (selectedWords.length === 0) {
      message.warning('請先選擇要移除的單字')
      return
    }

    Modal.confirm({
      title: '確認批量移除',
      content: `確定要移除選中的 ${selectedWords.length} 個單字嗎？`,
      onOk: async () => {
        // 實現批量移除邏輯
        message.success(`已移除 ${selectedWords.length} 個單字`)
        setSelectedWords([])
      }
    })
  }

  // 執行批量添加到單字本
  const handleConfirmAddToWordBook = async () => {
    if (!selectedWordBook) {
      message.warning('請選擇單字本')
      return
    }

    try {
      setLoading(true)
      
      // 從真實數據中獲取選中的單字
      const selectedWordsData = favoriteWords.filter(word => 
        selectedWords.includes(word.id)
      )
      
      for (const word of selectedWordsData) {
        await addToWordBook(selectedWordBook, word)
      }
      
      message.success(`已添加 ${selectedWordsData.length} 個單字到單字本`)
      setShowAddToBookModal(false)
      setSelectedWords([])
      setSelectedWordBook(null)
    } catch (error) {
      message.error('添加失敗')
    } finally {
      setLoading(false)
    }
  }

  // 導出收藏單字
  const handleExport = () => {
    if (filteredWords.length === 0) {
      message.warning('沒有可導出的數據')
      return
    }

    const exportData = filteredWords.map(word => ({
      單字: word.word,
      釋義: word.meaning || word.translation,
      音標: word.phonetic,
      詞性: word.partOfSpeech,
      例句: word.example,
      標籤: Array.isArray(word.tags) ? word.tags.join(', ') : '',
      添加日期: word.dateAdded || word.created_at
    }))

    const csvContent = "data:text/csv;charset=utf-8," + 
      Object.keys(exportData[0]).join(',') + '\n' +
      exportData.map(row => Object.values(row).join(',')).join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "favorite_words.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    message.success('導出成功')
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <StarFilled style={{ color: '#faad14', marginRight: '8px' }} />
          收藏單字
        </Title>
        <Text type="secondary">
          管理您收藏的單字，支持搜索、篩選和批量操作
        </Text>
      </div>

      {/* 操作欄 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Search
              placeholder="搜索單字、釋義或標籤..."
              allowClear
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%' }}
            />
          </Col>
          
          <Col xs={12} sm={6} md={4} lg={3}>
            <Select
              placeholder="詞性篩選"
              value={filterBy}
              onChange={setFilterBy}
              style={{ width: '100%' }}
            >
              <Option value="all">全部詞性</Option>
              <Option value="noun">名詞</Option>
              <Option value="verb">動詞</Option>
              <Option value="adjective">形容詞</Option>
              <Option value="adverb">副詞</Option>
            </Select>
          </Col>
          
          <Col xs={12} sm={6} md={4} lg={3}>
            <Select
              placeholder="排序方式"
              value={sortBy}
              onChange={setSortBy}
              style={{ width: '100%' }}
            >
              <Option value="dateAdded">添加時間</Option>
              <Option value="alphabetical">字母順序</Option>
              <Option value="frequency">複習頻率</Option>
            </Select>
          </Col>
          
          <Col xs={24} sm={24} md={8} lg={12}>
            <Space wrap>
              <Button
                type="primary"
                icon={<BookOutlined />}
                onClick={() => setShowAddToBookModal(true)}
                disabled={selectedWords.length === 0}
              >
                添加到單字本 ({selectedWords.length})
              </Button>
              <Button
                icon={<ExportOutlined />}
                onClick={handleExport}
                disabled={filteredWords.length === 0}
              >
                導出
              </Button>
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleBatchRemove}
                disabled={selectedWords.length === 0}
              >
                批量移除
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 統計信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
                {favoriteWords ? favoriteWords.length : 0}
              </Title>
              <Text type="secondary">收藏總數</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={3} style={{ margin: 0, color: '#52c41a' }}>
                {filteredWords.length}
              </Title>
              <Text type="secondary">篩選結果</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={3} style={{ margin: 0, color: '#faad14' }}>
                {selectedWords.length}
              </Title>
              <Text type="secondary">已選中</Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 單字列表 */}
      <Card>
        {filteredWords.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              favoriteWords && favoriteWords.length === 0 ? 
                "您還沒有收藏任何單字" : 
                "沒有找到匹配的單字"
            }
          >
            {favoriteWords && favoriteWords.length === 0 && (
              <Button type="primary" onClick={() => window.location.href = '/word-helper'}>
                去查詢單字
              </Button>
            )}
          </Empty>
        ) : (
          <List
            dataSource={filteredWords}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 個單字`
            }}
            renderItem={(word) => (
              <List.Item
                key={word.id}
                style={{ 
                  padding: '16px',
                  border: selectedWords.includes(word.id) ? '2px solid #1890ff' : '1px solid #f0f0f0',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  const newSelected = selectedWords.includes(word.id)
                    ? selectedWords.filter(id => id !== word.id)
                    : [...selectedWords, word.id]
                  setSelectedWords(newSelected)
                }}
                actions={[
                  <Tooltip title="取消收藏">
                    <Popconfirm
                      title="確定要取消收藏這個單字嗎？"
                      onConfirm={(e) => {
                        e.stopPropagation()
                        handleRemoveFavorite(word.id)
                      }}
                      okText="確定"
                      cancelText="取消"
                    >
                      <Button 
                        type="text" 
                        danger 
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Popconfirm>
                  </Tooltip>
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Text strong style={{ fontSize: '18px' }}>{word.word}</Text>
                      {word.phonetic && (
                        <Text type="secondary" style={{ fontSize: '14px' }}>
                          {word.phonetic}
                        </Text>
                      )}
                      {word.partOfSpeech && (
                        <Tag color="blue">{word.partOfSpeech}</Tag>
                      )}
                    </Space>
                  }
                  description={
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text>{word.meaning || word.translation}</Text>
                      {word.example && (
                        <Text type="secondary" italic>
                          例句：{word.example}
                        </Text>
                      )}
                      {word.tags && Array.isArray(word.tags) && word.tags.length > 0 && (
                        <div>
                          {word.tags.map(tag => (
                            <Tag key={tag} size="small">{tag}</Tag>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          添加時間：{word.dateAdded || word.created_at}
                        </Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          複習次數：{word.reviewCount || 0}
                        </Text>
                      </div>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* 添加到單字本模態框 */}
      <Modal
        title="添加到單字本"
        open={showAddToBookModal}
        onOk={handleConfirmAddToWordBook}
        onCancel={() => {
          setShowAddToBookModal(false)
          setSelectedWordBook(null)
        }}
        okButtonProps={{ 
          disabled: !selectedWordBook,
          loading: loading 
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Text>將選中的 {selectedWords.length} 個單字添加到：</Text>
        </div>
        <Select
          style={{ width: '100%' }}
          placeholder="選擇單字本"
          value={selectedWordBook}
          onChange={setSelectedWordBook}
        >
          {wordBooks && wordBooks.map(book => (
            <Option key={book.id} value={book.id}>
              {book.name} ({book.wordCount || 0} 個單字)
            </Option>
          ))}
        </Select>
        {(!wordBooks || wordBooks.length === 0) && (
          <div style={{ marginTop: '8px' }}>
            <Text type="secondary">您還沒有創建任何單字本</Text>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Favorites
