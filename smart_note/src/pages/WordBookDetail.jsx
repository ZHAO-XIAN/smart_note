// src/pages/WordBookDetail.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Tag,
  Progress,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Row,
  Col,
  Statistic,
  Divider
} from 'antd'
import {
  BookOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  ArrowLeftOutlined,
  StarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import { useWord } from '../contexts/WordContext'
import { wordBookService } from '../services'

const { Title, Text } = Typography
const { Option } = Select

// 自定義樣式
const customTableStyles = `
  .word-book-detail-table .ant-table-thead > tr > th {
    background-color: #fafafa !important;
    font-weight: bold !important;
    font-size: 14px !important;
    padding: 16px 12px !important;
    border-bottom: 2px solid #e8e8e8 !important;
  }
  
  .word-book-detail-table .ant-table-tbody > tr > td {
    padding: 16px 12px !important;
    border-bottom: 1px solid #f0f0f0 !important;
    vertical-align: top !important;
  }
  
  .word-book-detail-table .ant-table-tbody > tr:hover > td {
    background-color: #f5f5f5 !important;
  }
  
  .word-book-detail-table .ant-table-tbody > tr:nth-child(even) > td {
    background-color: #fafafa;
  }
  
  .word-book-detail-table .ant-table-tbody > tr:nth-child(odd) > td {
    background-color: #ffffff;
  }
  
  .word-book-detail-table .ant-table-tbody > tr:hover:nth-child(even) > td,
  .word-book-detail-table .ant-table-tbody > tr:hover:nth-child(odd) > td {
    background-color: #f0f9ff !important;
  }
`

const WordBookDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { wordBooks, loadWordBooks } = useWord()
  
  const [wordBook, setWordBook] = useState(null)
  const [words, setWords] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [addWordModalVisible, setAddWordModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [addWordForm] = Form.useForm()

  // 將數字掌握程度轉換為字符串狀態
  const getMasteryStatus = (masteryLevel) => {
    switch(masteryLevel) {
      case 1: return 'new'
      case 2: return 'studying'
      case 3: return 'studying'
      case 4: return 'studying'
      case 5: return 'mastered'
      default: return 'new'
    }
  }

  // 加載單字本詳情
  const loadWordBookDetail = async () => {
    try {
      setLoading(true)
      
      // 調用真實 API 獲取單字本詳情
      const detail = await wordBookService.getWordBookDetail(id)
      console.log('📚 單字本詳情 API 響應:', detail)
      
      // 設置單字本基本信息
      setWordBook({
        id: detail.id,
        name: detail.name,
        description: detail.description,
        wordCount: detail.word_count,
        createdAt: detail.created_at,
        updatedAt: detail.updated_at,
        category: 'other', // 後端目前沒有這個字段
        progress: 0 // 可以根據 mastery_level 計算
      })
      
      // 設置單字列表 
      const wordsData = detail.words.map(word => ({
        id: word.id,
        word: word.word,
        meaning: word.translation,
        phonetic: word.pronunciation || '',
        partOfSpeech: 'unknown', // 後端目前沒有這個字段
        mastery: getMasteryStatus(word.mastery_level),
        addedAt: word.added_at,
        lastReviewed: word.updated_at,
        reviewCount: 0, // 暫時設為 0，如果後端有這個數據再改
        synonyms: word.synonyms || [], // 從後端獲取同義詞數組
        exampleSentence: word.example_sentence
      }))
      
      setWords(wordsData)
    } catch (error) {
      message.error('加載單字本詳情失敗')
      console.error('Error loading word book detail:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWordBookDetail()
  }, [id])

  // 編輯單字本
  const handleEditWordBook = async (values) => {
    try {
      await wordBookService.updateWordBook(id, values)
      setEditModalVisible(false)
      message.success('單字本更新成功')
      await loadWordBooks() // 重新加載單字本列表
      await loadWordBookDetail() // 重新加載詳情
    } catch (error) {
      console.error('更新單字本失敗:', error)
      message.error(`更新失敗: ${error.response?.data?.detail || error.message}`)
    }
  }

  // 添加單字
  const handleAddWord = async (values) => {
    try {
      // 處理同義詞字符串，轉換為數組
      const synonymsArray = values.synonyms 
        ? values.synonyms.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : []
      
      const wordData = {
        word: values.word,
        translation: values.translation,
        example_sentence: values.example_sentence || '',
        pronunciation: values.pronunciation || '',
        notes: values.notes || ''
      }
      
      await wordBookService.addWordToBook(id, wordData)
      setAddWordModalVisible(false)
      addWordForm.resetFields()
      message.success('單字添加成功')
      await loadWordBookDetail() // 重新加載詳情
    } catch (error) {
      console.error('添加單字失敗:', error)
      message.error(`添加失敗: ${error.response?.data?.detail || error.message}`)
    }
  }

  // 刪除單字
  const handleDeleteWord = async (entryId) => {
    try {
      await wordBookService.removeWordFromBook(id, entryId)
      message.success('單字已刪除')
      await loadWordBookDetail() // 重新加載詳情
    } catch (error) {
      console.error('刪除單字失敗:', error)
      message.error(`刪除失敗: ${error.response?.data?.detail || error.message}`)
    }
  }

  // 更新掌握度
  const handleUpdateMastery = async (entryId, newMasteryLevel) => {
    try {
      await wordBookService.updateWordMastery(id, entryId, newMasteryLevel)
      message.success('掌握度已更新')
      await loadWordBookDetail() // 重新加載詳情
    } catch (error) {
      console.error('更新掌握度失敗:', error)
      message.error(`更新失敗: ${error.response?.data?.detail || error.message}`)
    }
  }

  // 掌握度顏色映射
  const getMasteryColor = (mastery) => {
    const colors = {
      'new': 'default',
      'studying': 'processing',
      'mastered': 'success'
    }
    return colors[mastery] || 'default'
  }

  // 掌握度文字映射
  const getMasteryText = (mastery) => {
    const texts = {
      'new': '新單字',
      'studying': '學習中',
      'mastered': '已掌握'
    }
    return texts[mastery] || '未知'
  }

  // 表格列定義
  const columns = [
    {
      title: '單字',
      dataIndex: 'word',
      key: 'word',
      width: '15%',
      render: (text, record) => (
        <div style={{ padding: '8px 0' }}>
          <Text strong style={{ fontSize: '16px', display: 'block' }}>{text}</Text>
          {record.phonetic && (
            <Text type="secondary" style={{ fontSize: '12px' }}>{record.phonetic}</Text>
          )}
        </div>
      )
    },
    {
      title: '釋義',
      dataIndex: 'meaning',
      key: 'meaning',
      width: '25%',
      render: (text, record) => (
        <div style={{ padding: '8px 0' }}>
          <Text style={{ fontSize: '14px', lineHeight: '1.5' }}>{text}</Text>
          {record.exampleSentence && (
            <div style={{ marginTop: '4px' }}>
              <Text type="secondary" style={{ fontSize: '12px', fontStyle: 'italic' }}>
                例句：{record.exampleSentence}
              </Text>
            </div>
          )}
        </div>
      )
    },
    {
      title: '掌握度',
      dataIndex: 'mastery',
      key: 'mastery',
      width: '15%',
      render: (mastery, record) => (
        <div style={{ padding: '8px 0' }}>
          <Select
            value={mastery}
            style={{ width: '100%' }}
            onChange={(value) => handleUpdateMastery(record.id, value)}
            size="small"
          >
            <Option value="new">🆕 新單字</Option>
            <Option value="studying">📚 學習中</Option>
            <Option value="mastered">✅ 已掌握</Option>
          </Select>
        </div>
      )
    },
    {
      title: '同義詞',
      dataIndex: 'synonyms',
      key: 'synonyms',
      width: '20%',
      render: (synonyms) => (
        <div style={{ padding: '8px 0' }}>
          {synonyms && synonyms.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {synonyms.map((synonym, index) => (
                <Tag key={index} color="blue" style={{ fontSize: '11px' }}>
                  {synonym}
                </Tag>
              ))}
            </div>
          ) : (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              暫無同義詞
            </Text>
          )}
        </div>
      )
    },
    {
      title: '添加時間',
      dataIndex: 'addedAt',
      key: 'addedAt',
      width: '15%',
      render: (date) => (
        <div style={{ padding: '8px 0' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {date ? new Date(date).toLocaleDateString('zh-TW') : '未知'}
          </Text>
        </div>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: '10%',
      render: (_, record) => (
        <div style={{ padding: '8px 0' }}>
          <Space>
            <Popconfirm
              title="確定要刪除這個單字嗎？"
              onConfirm={() => handleDeleteWord(record.id)}
              okText="確定"
              cancelText="取消"
            >
              <Button 
                type="text" 
                danger 
                icon={<DeleteOutlined />} 
                size="small"
              />
            </Popconfirm>
          </Space>
        </div>
      )
    }
  ]

  // 計算統計數據
  const stats = {
    total: words.length,
    mastered: words.filter(w => w.mastery === 'mastered').length,
    studying: words.filter(w => w.mastery === 'studying').length,
    new: words.filter(w => w.mastery === 'new').length
  }

  if (loading) {
    return <Card loading />
  }

  if (!wordBook) {
    return <Card>單字本不存在</Card>
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: customTableStyles }} />
      <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面頭部 */}
      <div style={{ marginBottom: '24px' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/wordbooks')}
          style={{ marginBottom: '16px' }}
        >
          返回單字本列表
        </Button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title level={2} style={{ margin: 0, marginBottom: '8px' }}>
              <BookOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              {wordBook.name}
            </Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>
              {wordBook.description}
            </Text>
          </div>
          
          <Space>
            <Button 
              icon={<EditOutlined />}
              onClick={() => {
                form.setFieldsValue(wordBook)
                setEditModalVisible(true)
              }}
            >
              編輯單字本
            </Button>
            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddWordModalVisible(true)}
            >
              添加單字
            </Button>
          </Space>
        </div>
      </div>

      {/* 統計卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="總單字數"
              value={stats.total}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="已掌握"
              value={stats.mastered}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="學習中"
              value={stats.studying}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="新單字"
              value={stats.new}
              valueStyle={{ color: '#faad14' }}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 進度條 */}
      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <Text strong style={{ marginRight: '16px' }}>學習進度：</Text>
          <Progress 
            percent={Math.round((stats.mastered / stats.total) * 100)} 
            style={{ flex: 1 }}
            strokeColor="#52c41a"
          />
        </div>
        <Text type="secondary">
          已掌握 {stats.mastered} / {stats.total} 個單字
        </Text>
      </Card>

      {/* 單字列表 */}
      <Card 
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>📚 單字列表</span>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setAddWordModalVisible(true)}
            >
              添加單字
            </Button>
          </div>
        }
        style={{ marginBottom: '24px' }}
        styles={{ body: { padding: '16px' } }}
      >
        <Table
          columns={columns}
          dataSource={words}
          rowKey="id"
          size="middle"
          scroll={{ x: true }}
          className="word-book-detail-table"
          pagination={{
            pageSize: 8,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 個單字`,
            pageSizeOptions: ['5', '8', '10', '20'],
            style: { marginTop: '16px' }
          }}
        />
      </Card>

      {/* 編輯單字本模態框 */}
      <Modal
        title="編輯單字本"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditWordBook}
        >
          <Form.Item
            name="name"
            label="單字本名稱"
            rules={[{ required: true, message: '請輸入單字本名稱' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          
          <Form.Item
            name="category"
            label="分類"
          >
            <Select>
              <Option value="daily">日常生活</Option>
              <Option value="technical">技術專業</Option>
              <Option value="academic">學術</Option>
              <Option value="business">商務</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                更新
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 添加單字模態框 */}
      <Modal
        title="添加單字"
        open={addWordModalVisible}
        onCancel={() => setAddWordModalVisible(false)}
        footer={null}
      >
        <Form
          form={addWordForm}
          layout="vertical"
          onFinish={handleAddWord}
        >
          <Form.Item
            name="word"
            label="單字"
            rules={[{ required: true, message: '請輸入單字' }]}
          >
            <Input placeholder="例：beautiful" />
          </Form.Item>
          
          <Form.Item
            name="phonetic"
            label="音標"
          >
            <Input placeholder="例：/ˈbjuːtɪfəl/" />
          </Form.Item>
          
          <Form.Item
            name="partOfSpeech"
            label="詞性"
            rules={[{ required: true, message: '請選擇詞性' }]}
          >
            <Select placeholder="選擇詞性">
              <Option value="noun">名詞</Option>
              <Option value="verb">動詞</Option>
              <Option value="adjective">形容詞</Option>
              <Option value="adverb">副詞</Option>
              <Option value="preposition">介詞</Option>
              <Option value="conjunction">連詞</Option>
              <Option value="interjection">感嘆詞</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="meaning"
            label="釋義"
            rules={[{ required: true, message: '請輸入釋義' }]}
          >
            <Input.TextArea rows={2} placeholder="例：美麗的，漂亮的" />
          </Form.Item>
          
          <Form.Item
            name="synonyms"
            label="同義詞"
          >
            <Input placeholder="例：gorgeous, lovely, pretty（用逗號分隔）" />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                添加
              </Button>
              <Button onClick={() => setAddWordModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
                </Form>
      </Modal>
      </div>
    </>
  )
}

export default WordBookDetail
