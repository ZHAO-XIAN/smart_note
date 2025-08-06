// components/word/WordList.jsx
import React, { useState, useMemo } from 'react'
import { 
  List, 
  Space, 
  Select, 
  Typography,
  Divider,
  Row,
  Col,
  Affix
} from 'antd'
import { 
  AppstoreOutlined, 
  UnorderedListOutlined,
  SortAscendingOutlined,
  FilterOutlined
} from '@ant-design/icons'
import WordCard, { SimpleWordCard } from './WordCard'
import { 
  LoadingSpinner, 
  EmptyState, 
  PaginationBar,
  SearchInput 
} from '../common'

const { Text } = Typography
const { Option } = Select

/**
 * 📋 單字列表組件
 * 提供單字的列表展示，支持搜索、排序、分頁等功能
 */

const WordList = ({
  words = [],
  loading = false,
  total = 0,
  current = 1,
  pageSize = 20,
  layout = 'card', // card, list
  showSearch = true,
  showSort = true,
  showFilter = true,
  showPagination = true,
  onPageChange,
  onSearch,
  onSort,
  onFilter,
  onWordAction, // 統一的單字操作處理
  emptyText = '暫無單字數據',
  emptyDescription = '請嘗試搜索或添加新的單字',
  searchPlaceholder = '搜索單字...',
  style = {},
  ...props
}) => {
  const [sortBy, setSortBy] = useState('created_desc') // created_desc, created_asc, alpha_asc, alpha_desc, mastery_desc
  const [filterBy, setFilterBy] = useState('all') // all, favorites, high_mastery, low_mastery
  const [localLayout, setLocalLayout] = useState(layout)

  // 排序選項
  const sortOptions = [
    { value: 'created_desc', label: '最新添加' },
    { value: 'created_asc', label: '最早添加' },
    { value: 'alpha_asc', label: '字母順序 A-Z' },
    { value: 'alpha_desc', label: '字母順序 Z-A' },
    { value: 'mastery_desc', label: '掌握度高到低' },
    { value: 'mastery_asc', label: '掌握度低到高' },
    { value: 'frequency_desc', label: '查詢頻率高到低' }
  ]

  // 篩選選項
  const filterOptions = [
    { value: 'all', label: '全部單字' },
    { value: 'favorites', label: '收藏的單字' },
    { value: 'high_mastery', label: '掌握度高(4-5星)' },
    { value: 'low_mastery', label: '掌握度低(1-2星)' },
    { value: 'recent', label: '最近查詢' }
  ]

  // 處理排序變化
  const handleSortChange = (value) => {
    setSortBy(value)
    if (onSort) {
      onSort(value)
    }
  }

  // 處理篩選變化
  const handleFilterChange = (value) => {
    setFilterBy(value)
    if (onFilter) {
      onFilter(value)
    }
  }

  // 處理搜索
  const handleSearch = (query, filters) => {
    if (onSearch) {
      onSearch(query, filters)
    }
  }

  // 處理單字操作
  const handleWordAction = (action, word, ...args) => {
    if (onWordAction) {
      onWordAction(action, word, ...args)
    }
  }

  // 渲染工具欄
  const renderToolbar = () => (
    <div style={{ 
      marginBottom: '16px',
      padding: '16px',
      backgroundColor: '#fafafa',
      borderRadius: '6px'
    }}>
      <Row gutter={[16, 8]} align="middle">
        {/* 搜索框 */}
        {showSearch && (
          <Col xs={24} sm={24} md={12} lg={10}>
            <SearchInput
              placeholder={searchPlaceholder}
              onSearch={handleSearch}
              allowClear
              size="default"
            />
          </Col>
        )}

        {/* 右側控制項 */}
        <Col xs={24} sm={24} md={12} lg={14}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            {/* 排序 */}
            {showSort && (
              <Space align="center">
                <SortAscendingOutlined style={{ color: '#8c8c8c' }} />
                <Select
                  value={sortBy}
                  onChange={handleSortChange}
                  style={{ minWidth: '120px' }}
                  size="default"
                >
                  {sortOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Space>
            )}

            {/* 篩選 */}
            {showFilter && (
              <Space align="center">
                <FilterOutlined style={{ color: '#8c8c8c' }} />
                <Select
                  value={filterBy}
                  onChange={handleFilterChange}
                  style={{ minWidth: '100px' }}
                  size="default"
                >
                  {filterOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Space>
            )}

            {/* 布局切換 */}
            <Space.Compact>
              <Select
                value={localLayout}
                onChange={setLocalLayout}
                style={{ width: '100px' }}
                size="default"
              >
                <Option value="card">
                  <Space>
                    <AppstoreOutlined />
                    卡片
                  </Space>
                </Option>
                <Option value="list">
                  <Space>
                    <UnorderedListOutlined />
                    列表
                  </Space>
                </Option>
              </Select>
            </Space.Compact>
          </div>
        </Col>
      </Row>
    </div>
  )

  // 渲染統計信息
  const renderStats = () => (
    <div style={{ 
      marginBottom: '16px',
      textAlign: 'center'
    }}>
      <Text type="secondary">
        共找到 <Text strong>{total}</Text> 個單字
        {current && pageSize && (
          <>
            ，當前顯示第 <Text strong>{(current - 1) * pageSize + 1}</Text> - 
            <Text strong>{Math.min(current * pageSize, total)}</Text> 項
          </>
        )}
      </Text>
    </div>
  )

  // 卡片布局渲染
  const renderCardLayout = () => (
    <Row gutter={[16, 16]}>
      {words.map((word, index) => (
        <Col 
          key={word.id || word.word || index}
          xs={24} 
          sm={12} 
          md={8} 
          lg={6} 
          xl={6}
        >
          <WordCard
            {...word}
            onFavorite={(wordText, isFav) => 
              handleWordAction('favorite', word, isFav)
            }
            onAddToWordBook={(wordText) => 
              handleWordAction('addToWordBook', word)
            }
            onUpdateMastery={(wordText, level) => 
              handleWordAction('updateMastery', word, level)
            }
            onPlayPronunciation={(wordText, pronunciation) => 
              handleWordAction('playPronunciation', word, pronunciation)
            }
            onCopy={(wordText, content) => 
              handleWordAction('copy', word, content)
            }
            onShare={(wordText) => 
              handleWordAction('share', word)
            }
          />
        </Col>
      ))}
    </Row>
  )

  // 列表布局渲染
  const renderListLayout = () => (
    <List
      dataSource={words}
      renderItem={(word, index) => (
        <List.Item key={word.id || word.word || index}>
          <SimpleWordCard
            {...word}
            style={{ width: '100%' }}
            onFavorite={(wordText, isFav) => 
              handleWordAction('favorite', word, isFav)
            }
            onAddToWordBook={(wordText) => 
              handleWordAction('addToWordBook', word)
            }
          />
        </List.Item>
      )}
    />
  )

  // 如果正在加載
  if (loading) {
    return <LoadingSpinner tip="加載單字中..." />
  }

  // 如果沒有數據
  if (!words || words.length === 0) {
    return (
      <div style={style}>
        {(showSearch || showSort || showFilter) && renderToolbar()}
        <EmptyState
          title={emptyText}
          description={emptyDescription}
          type="words"
        />
      </div>
    )
  }

  return (
    <div style={style} {...props}>
      {/* 工具欄 */}
      {(showSearch || showSort || showFilter) && renderToolbar()}

      {/* 統計信息 */}
      {renderStats()}

      {/* 單字列表 */}
      <div style={{ minHeight: '400px' }}>
        {localLayout === 'card' ? renderCardLayout() : renderListLayout()}
      </div>

      {/* 分頁 */}
      {showPagination && total > pageSize && (
        <div style={{ marginTop: '24px' }}>
          <PaginationBar
            current={current}
            total={total}
            pageSize={pageSize}
            onChange={onPageChange}
            showTotal={true}
            showSizeChanger={true}
          />
        </div>
      )}
    </div>
  )
}

// 簡化的單字列表
export const SimpleWordList = ({ words, ...props }) => (
  <WordList
    words={words}
    showSearch={false}
    showSort={false}
    showFilter={false}
    showPagination={false}
    layout="list"
    {...props}
  />
)

// 收藏單字列表
export const FavoriteWordList = ({ words, ...props }) => (
  <WordList
    words={words}
    emptyText="還沒有收藏的單字"
    emptyDescription="收藏您喜歡的單字，方便日後復習"
    {...props}
  />
)

// 單字本單字列表
export const WordBookWordList = ({ words, ...props }) => (
  <WordList
    words={words}
    emptyText="單字本為空"
    emptyDescription="添加單字到您的單字本中"
    searchPlaceholder="在此單字本中搜索..."
    {...props}
  />
)

export default WordList
