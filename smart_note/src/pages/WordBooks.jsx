// src/pages/WordBooks.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Space,
  Input,
  Select,
  Modal,
  Form,
  message,
  Badge,
  Progress,
  Tooltip,
  Empty,
  App
} from 'antd'
import {
  PlusOutlined,
  BookOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  FilterOutlined,
  StarOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import { LoadingSpinner, EmptyState } from '../components/common'
import { colors } from '../config/theme'
import { useWord } from '../contexts/WordContext'
import dayjs from 'dayjs'

const { Title, Text, Paragraph } = Typography
const { Option } = Select
const { TextArea } = Input

/**
 * 📚 單字本管理頁面
 * 管理用戶的單字本，包括創建、編輯、刪除和瀏覽功能
 */
const WordBooks = () => {
  const navigate = useNavigate()
  const { modal, message } = App.useApp() // 使用 App.useApp() 獲取 modal 和 message 實例
  const { 
    wordBooks: contextWordBooks, 
    loadWordBooks, 
    createWordBook, 
    updateWordBook, 
    deleteWordBook,
    state 
  } = useWord()
  const [loading, setLoading] = useState(true)
  const [localWordBooks, setLocalWordBooks] = useState([])
  const [filteredWordBooks, setFilteredWordBooks] = useState([])
  const [searchValue, setSearchValue] = useState('')
  const [sortBy, setSortBy] = useState('updated_at')
  const [filterBy, setFilterBy] = useState('all')
  
  // 模態框狀態
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editingWordBook, setEditingWordBook] = useState(null)
  
  const [form] = Form.useForm()

  // 從 WordContext 或 API 加載真實數據
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      
      try {
        // 從 WordContext 獲取單字本數據
        console.log('🔍 開始加載單字本數據...')
        await loadWordBooks()
        console.log('📊 contextWordBooks:', contextWordBooks)
        if (contextWordBooks && contextWordBooks.length > 0) {
          console.log('✅ 找到 contextWordBooks，數量:', contextWordBooks.length)
          setLocalWordBooks(contextWordBooks)
          setFilteredWordBooks(contextWordBooks)
        } else {
          console.log('⚠️ contextWordBooks 為空或未定義')
          // 如果沒有數據，設為空數組
          setLocalWordBooks([])
          setFilteredWordBooks([])
        }
      } catch (error) {
        console.error('載入單字本失敗:', error)
        setLocalWordBooks([])
        setFilteredWordBooks([])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // 監聽 contextWordBooks 變化
  useEffect(() => {
    console.log('📈 contextWordBooks 變化:', contextWordBooks)
    if (contextWordBooks) {
      console.log('✅ 更新 localWordBooks，數量:', contextWordBooks.length)
      setLocalWordBooks(contextWordBooks)
      setFilteredWordBooks(contextWordBooks)
    }
  }, [contextWordBooks])

  // 搜索和過濾
  useEffect(() => {
    let filtered = [...localWordBooks]

    // 搜索過濾
    if (searchValue) {
      filtered = filtered.filter(book => 
        book.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        book.description.toLowerCase().includes(searchValue.toLowerCase()) ||
        book.tags.some(tag => tag.toLowerCase().includes(searchValue.toLowerCase()))
      )
    }

    // 分類過濾
    if (filterBy !== 'all') {
      filtered = filtered.filter(book => book.category === filterBy)
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'created_at':
          return new Date(b.createdAt) - new Date(a.createdAt)
        case 'updated_at':
          return new Date(b.updatedAt) - new Date(a.updatedAt)
        case 'progress':
          const progressA = a.totalWords > 0 ? a.masteredWords / a.totalWords : 0
          const progressB = b.totalWords > 0 ? b.masteredWords / b.totalWords : 0
          return progressB - progressA
        default:
          return 0
      }
    })

    setFilteredWordBooks(filtered)
  }, [localWordBooks, searchValue, sortBy, filterBy])

  // 檢查單字本名稱是否重複
  const validateWordBookName = async (_, value) => {
    if (!value) return Promise.resolve()
    
    const existingBook = localWordBooks.find(book => 
      book.name.toLowerCase() === value.toLowerCase()
    )
    
    if (existingBook) {
      return Promise.reject(new Error('此名稱已存在，請使用其他名稱'))
    }
    return Promise.resolve()
  }

  // 創建單字本
  const handleCreateWordBook = async (values) => {
    try {
      const newWordBook = {
        id: Date.now(),
        ...values,
        totalWords: 0,
        masteredWords: 0,
        favoriteWords: 0,
        createdAt: dayjs().format('YYYY-MM-DD'),
        updatedAt: dayjs().format('YYYY-MM-DD'),
        color: '#1890ff',
        isPublic: false,
        tags: values.tags ? values.tags.split(',').map(tag => tag.trim()) : []
      }
      
      // 使用 WordContext 的創建函數
      const result = await createWordBook(newWordBook)
      if (result) {
        setCreateModalVisible(false)
        form.resetFields()
        message.success('單字本創建成功！')
      } else {
        // 錯誤信息會從 WordContext 中的 state.error 獲取
        if (state.error && state.error.includes('已存在')) {
          message.error(`單字本 "${values.name}" 已存在，請使用其他名稱`)
        } else {
          message.error(state.error || '創建失敗，請重試')
        }
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        message.error(`單字本 "${values.name}" 已存在，請使用其他名稱`)
      } else {
        message.error('創建失敗，請重試')
      }
    }
  }

  // 編輯單字本
  const handleEditWordBook = async (values) => {
    try {
      const updatedWordBook = {
        ...editingWordBook,
        ...values,
        updatedAt: dayjs().format('YYYY-MM-DD'),
        tags: values.tags ? values.tags.split(',').map(tag => tag.trim()) : []
      }
      
      // 使用 WordContext 的更新函數
      await updateWordBook(editingWordBook.id, updatedWordBook)
      setEditModalVisible(false)
      setEditingWordBook(null)
      form.resetFields()
      message.success('單字本更新成功！')
    } catch (error) {
      message.error('更新失敗，請重試')
    }
  }

  // 刪除單字本
  const handleDeleteWordBook = (wordBook) => {
    modal.confirm({
      title: '確認刪除',
      content: `確定要刪除單字本「${wordBook.name}」嗎？此操作無法恢復。`,
      okText: '確認刪除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          // 使用 WordContext 的刪除函數
          await deleteWordBook(wordBook.id)
          message.success('單字本已刪除')
        } catch (error) {
          message.error('刪除失敗，請重試')
        }
      }
    })
  }

  // 打開編輯模態框
  const openEditModal = (wordBook) => {
    setEditingWordBook(wordBook)
    form.setFieldsValue({
      ...wordBook,
      tags: wordBook.tags.join(', ')
    })
    setEditModalVisible(true)
  }

  // 計算掌握率
  const getMasteryRate = (wordBook) => {
    return wordBook.totalWords > 0 
      ? Math.round((wordBook.masteredWords / wordBook.totalWords) * 100)
      : 0
  }

  // 獲取分類圖標
  const getCategoryIcon = (category) => {
    const icons = {
      exam: '🎓',
      business: '💼',
      daily: '🏠',
      technology: '💻',
      travel: '✈️',
      medical: '⚕️'
    }
    return icons[category] || '📖'
  }

  if (loading) {
    return <LoadingSpinner tip="正在加載單字本..." />
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面標題和操作 */}
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <Title level={2} style={{ margin: 0, color: colors.primary }}>
            📚 我的單字本
          </Title>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setCreateModalVisible(true)}
          >
            創建單字本
          </Button>
        </div>

        {/* 搜索和過濾器 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索單字本..."
              prefix={<SearchOutlined />}
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={4} lg={3}>
            <Select
              placeholder="分類"
              value={filterBy}
              onChange={setFilterBy}
              style={{ width: '100%' }}
            >
              <Option value="all">全部分類</Option>
              <Option value="exam">考試</Option>
              <Option value="business">商務</Option>
              <Option value="daily">日常</Option>
              <Option value="technology">科技</Option>
            </Select>
          </Col>
          <Col xs={12} sm={6} md={4} lg={3}>
            <Select
              placeholder="排序"
              value={sortBy}
              onChange={setSortBy}
              style={{ width: '100%' }}
            >
              <Option value="updated_at">最近更新</Option>
              <Option value="created_at">創建時間</Option>
              <Option value="name">名稱</Option>
              <Option value="progress">學習進度</Option>
            </Select>
          </Col>
        </Row>
      </div>

      {/* 單字本網格 */}
      <div className="wordbooks-grid">
        {filteredWordBooks.length === 0 ? (
          <EmptyState
            title="暫無單字本"
            description={searchValue ? "沒有找到匹配的單字本" : "創建您的第一個單字本開始學習"}
            type="data"
            action={
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
              >
                創建單字本
              </Button>
            }
          />
        ) : (
          <Row gutter={[16, 24]}>
            {filteredWordBooks.map(wordBook => {
              const masteryRate = getMasteryRate(wordBook)
              
              return (
                <Col xs={24} sm={12} md={8} lg={6} key={wordBook.id}>
                  <Card
                    hoverable
                    style={{ 
                      height: '320px',
                      marginBottom: '16px'
                    }}
                    styles={{ 
                      body: {
                        padding: '16px',
                        height: 'calc(100% - 57px)', // 減去 actions 區域的高度
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                      }
                    }}
                    actions={[
                      <Tooltip title="編輯">
                        <EditOutlined 
                          key="edit" 
                          onClick={() => openEditModal(wordBook)}
                        />
                      </Tooltip>,
                      <Tooltip title="刪除">
                        <DeleteOutlined 
                          key="delete" 
                          onClick={() => handleDeleteWordBook(wordBook)}
                        />
                      </Tooltip>,
                      <Tooltip title="查看詳情">
                        <BookOutlined 
                          key="view"
                          onClick={() => navigate(`/wordbooks/${wordBook.id}`)}
                        />
                      </Tooltip>
                    ]}
                  >
                    {/* 單字本標題 */}
                    <div style={{ marginBottom: '12px' }}>
                      <Space align="start">
                        <span style={{ fontSize: '20px' }}>
                          {getCategoryIcon(wordBook.category)}
                        </span>
                        <div>
                          <Title level={5} style={{ margin: 0, marginBottom: '4px' }}>
                            {wordBook.name}
                          </Title>
                          {wordBook.isPublic && (
                            <Badge status="success" text="公開" />
                          )}
                        </div>
                      </Space>
                    </div>

                    {/* 描述 */}
                    <Paragraph
                      ellipsis={{ rows: 2, expandable: false }}
                      style={{ 
                        flex: '0 0 auto',
                        marginBottom: '12px',
                        fontSize: '13px',
                        color: colors.textSecondary,
                        lineHeight: '1.4',
                        minHeight: '36px', // 固定最小高度
                        maxHeight: '36px'  // 固定最大高度
                      }}
                    >
                      {wordBook.description || '暫無描述'}
                    </Paragraph>

                    {/* 統計信息 */}
                    <div style={{ 
                      marginBottom: '12px',
                      flex: '0 0 auto'
                    }}>
                      <Row gutter={[8, 8]}>
                        <Col span={8}>
                          <div style={{ textAlign: 'center' }}>
                            <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>總數</Text>
                            <div style={{ fontSize: '14px', fontWeight: 'bold', color: colors.primary }}>
                              {wordBook.totalWords}
                            </div>
                          </div>
                        </Col>
                        <Col span={8}>
                          <div style={{ textAlign: 'center' }}>
                            <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>已掌握</Text>
                            <div style={{ fontSize: '14px', fontWeight: 'bold', color: colors.success }}>
                              {wordBook.masteredWords}
                            </div>
                          </div>
                        </Col>
                        <Col span={8}>
                          <div style={{ textAlign: 'center' }}>
                            <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>收藏</Text>
                            <div style={{ fontSize: '14px', fontWeight: 'bold', color: colors.warning }}>
                              {wordBook.favoriteWords}
                            </div>
                          </div>
                        </Col>
                      </Row>
                    </div>

                    {/* 進度條 */}
                    <div style={{ 
                      marginBottom: '8px',
                      flex: '0 0 auto'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '4px'
                      }}>
                        <Text style={{ fontSize: '11px' }}>學習進度</Text>
                        <Text style={{ fontSize: '11px', fontWeight: 'bold' }}>
                          {masteryRate}%
                        </Text>
                      </div>
                      <Progress
                        percent={masteryRate}
                        strokeColor={wordBook.color}
                        trailColor={colors.borderLight}
                        showInfo={false}
                        size="small"
                        strokeWidth={4}
                      />
                    </div>

                    {/* 更新時間 */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginTop: 'auto', // 將此區域推到底部
                      paddingTop: '8px'
                    }}>
                      <Space size="small">
                        <ClockCircleOutlined style={{ fontSize: '11px', color: colors.textSecondary }} />
                        <Text style={{ fontSize: '11px', color: colors.textSecondary }}>
                          {dayjs(wordBook.updatedAt).format('MM-DD')}
                        </Text>
                      </Space>
                    </div>
                  </Card>
                </Col>
              )
            })}
          </Row>
        )}
      </div>

      {/* 創建單字本模態框 */}
      <Modal
        title="📚 創建新單字本"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateWordBook}
        >
          <Form.Item
            label="單字本名稱"
            name="name"
            rules={[
              { required: true, message: '請輸入單字本名稱' },
              { max: 50, message: '名稱不能超過50個字符' },
              { validator: validateWordBookName }
            ]}
          >
            <Input placeholder="例如：TOEFL 核心詞彙" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
            rules={[
              { max: 200, message: '描述不能超過200個字符' }
            ]}
          >
            <TextArea 
              rows={3} 
              placeholder="簡要描述這個單字本的用途和內容..." 
            />
          </Form.Item>

          <Form.Item
            label="分類"
            name="category"
            rules={[{ required: true, message: '請選擇分類' }]}
          >
            <Select placeholder="選擇單字本分類">
              <Option value="exam">🎓 考試</Option>
              <Option value="business">💼 商務</Option>
              <Option value="daily">🏠 日常</Option>
              <Option value="technology">💻 科技</Option>
              <Option value="travel">✈️ 旅遊</Option>
              <Option value="medical">⚕️ 醫學</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="標籤"
            name="tags"
            help="用逗號分隔多個標籤"
          >
            <Input placeholder="例如：TOEFL, 考試, 學術" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setCreateModalVisible(false)
                form.resetFields()
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                創建
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 編輯單字本模態框 */}
      <Modal
        title="✏️ 編輯單字本"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false)
          setEditingWordBook(null)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditWordBook}
        >
          <Form.Item
            label="單字本名稱"
            name="name"
            rules={[
              { required: true, message: '請輸入單字本名稱' },
              { max: 50, message: '名稱不能超過50個字符' }
            ]}
          >
            <Input placeholder="例如：TOEFL 核心詞彙" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
            rules={[
              { max: 200, message: '描述不能超過200個字符' }
            ]}
          >
            <TextArea 
              rows={3} 
              placeholder="簡要描述這個單字本的用途和內容..." 
            />
          </Form.Item>

          <Form.Item
            label="分類"
            name="category"
            rules={[{ required: true, message: '請選擇分類' }]}
          >
            <Select placeholder="選擇單字本分類">
              <Option value="exam">🎓 考試</Option>
              <Option value="business">💼 商務</Option>
              <Option value="daily">🏠 日常</Option>
              <Option value="technology">💻 科技</Option>
              <Option value="travel">✈️ 旅遊</Option>
              <Option value="medical">⚕️ 醫學</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="標籤"
            name="tags"
            help="用逗號分隔多個標籤"
          >
            <Input placeholder="例如：TOEFL, 考試, 學術" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setEditModalVisible(false)
                setEditingWordBook(null)
                form.resetFields()
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default WordBooks
