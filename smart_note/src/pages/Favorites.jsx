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
  Form,
  App
} from 'antd'
import {
  StarFilled,
  StarOutlined,
  DeleteOutlined,
  SearchOutlined,
  BookOutlined,
  SortAscendingOutlined,
  FilterOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { useWord } from '../contexts/WordContext'
import { WordCard } from '../components/word'

const { Title, Text } = Typography
const { Search } = Input
const { Option } = Select

const Favorites = () => {
  const { favoriteWords, removeFromFavorites, wordBooks, addToWordBook, loadFavoriteWords } = useWord()
  const { modal, message: messageApi } = App.useApp()
  
  const [filteredWords, setFilteredWords] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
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
        word.translation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        word.ex_sentence?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (word.similar_words && Array.isArray(word.similar_words) && word.similar_words.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      )
    }

    // 按收藏時間排序（最新的在前）
    filtered.sort((a, b) => {
      return new Date(b.favorited_at || 0) - new Date(a.favorited_at || 0)
    })

    setFilteredWords(filtered)
  }

  useEffect(() => {
    filterAndSortWords()
  }, [favoriteWords, searchQuery])

  // 組件載入時獲取數據
  useEffect(() => {
    console.log('🔄 Favorites: 組件載入，開始獲取收藏數據...')
    loadFavoriteWords()
  }, [])

  // 監聽 favoriteWords 變化
  useEffect(() => {
    console.log('⭐ Favorites: favoriteWords 數據變化:', favoriteWords)
    console.log('⭐ Favorites: favoriteWords 類型:', typeof favoriteWords)
    console.log('⭐ Favorites: favoriteWords 是否為數組:', Array.isArray(favoriteWords))
    console.log('⭐ Favorites: favoriteWords 長度:', favoriteWords ? favoriteWords.length : 'null/undefined')
  }, [favoriteWords])

  // 取消收藏
  const handleRemoveFavorite = async (wordId) => {
    try {
      setLoading(true)
      // 從真實數據中查找要移除的單字
      const wordToRemove = favoriteWords.find(w => w.id === wordId)
      if (wordToRemove) {
        await removeFromFavorites(wordToRemove.word)
        messageApi.success('已取消收藏')
        filterAndSortWords() // 重新過濾
      }
    } catch (error) {
      messageApi.error('操作失敗')
    } finally {
      setLoading(false)
    }
  }

  // 批量取消收藏
  const handleBatchRemove = () => {
    if (selectedWords.length === 0) {
      messageApi.warning('請先選擇要移除的單字')
      return
    }

    modal.confirm({
      title: '確認批量移除',
      content: `確定要移除選中的 ${selectedWords.length} 個單字嗎？`,
      onOk: async () => {
        try {
          setLoading(true)
          // 從真實數據中獲取選中的單字
          const selectedWordsData = favoriteWords.filter(word => 
            selectedWords.includes(word.id)
          )
          
          // 批量移除收藏
          for (const word of selectedWordsData) {
            await removeFromFavorites(word.word)
          }
          
          messageApi.success(`已移除 ${selectedWords.length} 個單字`)
          setSelectedWords([])
          filterAndSortWords() // 重新過濾
        } catch (error) {
          messageApi.error('批量移除失敗')
        } finally {
          setLoading(false)
        }
      }
    })
  }

  // 執行批量添加到單字本
  const handleConfirmAddToWordBook = async () => {
    if (!selectedWordBook) {
      messageApi.warning('請選擇單字本')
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
      
      messageApi.success(`已添加 ${selectedWordsData.length} 個單字到單字本`)
      setShowAddToBookModal(false)
      setSelectedWords([])
      setSelectedWordBook(null)
    } catch (error) {
      messageApi.error('添加失敗')
    } finally {
      setLoading(false)
    }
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
          <Col xs={24} sm={12} md={10} lg={8}>
            <Search
              placeholder="搜索單字、釋義或例句..."
              allowClear
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%' }}
            />
          </Col>
          
          <Col xs={24} sm={12} md={14} lg={16}>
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
        <Col xs={24} sm={12}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
                {favoriteWords ? favoriteWords.length : 0}
              </Title>
              <Text type="secondary">收藏總數</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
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
                    </Space>
                  }
                  description={
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text>{word.translation}</Text>
                      {word.ex_sentence && (
                        <Text type="secondary" italic>
                          例句：{word.ex_sentence}
                        </Text>
                      )}
                      {word.similar_words && Array.isArray(word.similar_words) && word.similar_words.length > 0 && (
                        <div>
                          {word.similar_words.map((similarWord, index) => (
                            <Tag key={index} size="small">{similarWord}</Tag>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          添加時間：{word.favorited_at ? new Date(word.favorited_at).toLocaleDateString() : '未知'}
                        </Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          收藏ID：{word.id}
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
