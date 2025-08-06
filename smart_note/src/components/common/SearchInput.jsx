// components/common/SearchInput.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Input, Button, Space, Dropdown, Tag, Typography } from 'antd'
import { 
  SearchOutlined, 
  CloseOutlined, 
  HistoryOutlined,
  FilterOutlined,
  ClearOutlined
} from '@ant-design/icons'
import { debounce } from 'lodash'

const { Text } = Typography

/**
 * 🔍 搜索輸入框組件
 * 提供高級搜索功能，包含搜索歷史、實時搜索、過濾器等
 */

const SearchInput = ({
  placeholder = '請輸入搜索關鍵字...',
  onSearch,
  onRealtimeSearch,
  allowClear = true,
  showHistory = true,
  showFilter = false,
  maxHistoryItems = 10,
  debounceMs = 300,
  size = 'middle',
  style = {},
  filterOptions = [],
  defaultValue = '',
  disabled = false,
  loading = false,
  enterButton = true,
  ...props
}) => {
  const [searchValue, setSearchValue] = useState(defaultValue)
  const [searchHistory, setSearchHistory] = useState(() => {
    if (!showHistory) return []
    try {
      return JSON.parse(localStorage.getItem('searchHistory') || '[]')
    } catch {
      return []
    }
  })
  const [activeFilters, setActiveFilters] = useState([])
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false)
  
  const inputRef = useRef(null)

  // 防抖的實時搜索
  const debouncedRealtimeSearch = useCallback(
    debounce((value, filters) => {
      if (onRealtimeSearch && value.trim()) {
        onRealtimeSearch(value.trim(), filters)
      }
    }, debounceMs),
    [onRealtimeSearch, debounceMs]
  )

  // 處理搜索值變化
  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchValue(value)
    
    // 實時搜索
    if (onRealtimeSearch) {
      debouncedRealtimeSearch(value, activeFilters)
    }
  }

  // 執行搜索
  const handleSearch = (value = searchValue, filters = activeFilters) => {
    const trimmedValue = value.trim()
    if (!trimmedValue) return

    // 添加到搜索歷史
    if (showHistory) {
      addToHistory(trimmedValue)
    }

    // 執行搜索回調
    if (onSearch) {
      onSearch(trimmedValue, filters)
    }

    setShowHistoryDropdown(false)
  }

  // 添加到搜索歷史
  const addToHistory = (searchTerm) => {
    const newHistory = [
      searchTerm,
      ...searchHistory.filter(item => item !== searchTerm)
    ].slice(0, maxHistoryItems)
    
    setSearchHistory(newHistory)
    localStorage.setItem('searchHistory', JSON.stringify(newHistory))
  }

  // 清除搜索歷史
  const clearHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('searchHistory')
    setShowHistoryDropdown(false)
  }

  // 處理歷史項目點擊
  const handleHistoryItemClick = (item) => {
    setSearchValue(item)
    handleSearch(item)
  }

  // 處理過濾器變化
  const handleFilterChange = (filter) => {
    const newFilters = activeFilters.includes(filter)
      ? activeFilters.filter(f => f !== filter)
      : [...activeFilters, filter]
    
    setActiveFilters(newFilters)
    
    // 如果有搜索值，重新搜索
    if (searchValue.trim()) {
      handleSearch(searchValue, newFilters)
    }
  }

  // 清除所有過濾器
  const clearFilters = () => {
    setActiveFilters([])
    if (searchValue.trim()) {
      handleSearch(searchValue, [])
    }
  }

  // 搜索歷史下拉菜單
  const historyDropdownItems = showHistory && searchHistory.length > 0 ? [
    {
      key: 'history-header',
      label: (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '4px 0'
        }}>
          <Text type="secondary">
            <HistoryOutlined /> 搜索歷史
          </Text>
          <Button 
            type="text" 
            size="small" 
            icon={<ClearOutlined />}
            onClick={clearHistory}
          >
            清除
          </Button>
        </div>
      ),
      disabled: true
    },
    { type: 'divider' },
    ...searchHistory.map((item, index) => ({
      key: `history-${index}`,
      label: (
        <div 
          onClick={() => handleHistoryItemClick(item)}
          style={{ cursor: 'pointer', padding: '4px 0' }}
        >
          <Text>{item}</Text>
        </div>
      )
    }))
  ] : []

  // 過濾器下拉菜單
  const filterDropdownItems = showFilter && filterOptions.length > 0 ? [
    {
      key: 'filter-header',
      label: (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '4px 0'
        }}>
          <Text type="secondary">
            <FilterOutlined /> 過濾器
          </Text>
          {activeFilters.length > 0 && (
            <Button 
              type="text" 
              size="small" 
              onClick={clearFilters}
            >
              清除
            </Button>
          )}
        </div>
      ),
      disabled: true
    },
    { type: 'divider' },
    ...filterOptions.map(option => ({
      key: `filter-${option.value}`,
      label: (
        <div 
          onClick={() => handleFilterChange(option.value)}
          style={{ cursor: 'pointer', padding: '4px 0' }}
        >
          <Space>
            <input
              type="checkbox"
              checked={activeFilters.includes(option.value)}
              onChange={() => {}}
              style={{ marginRight: '8px' }}
            />
            <Text>{option.label}</Text>
          </Space>
        </div>
      )
    }))
  ] : []

  // 搜索按鈕
  const searchButton = enterButton ? (
    <Button 
      type="primary" 
      icon={<SearchOutlined />}
      loading={loading}
      onClick={() => handleSearch()}
      disabled={disabled}
    >
      {typeof enterButton === 'string' ? enterButton : '搜索'}
    </Button>
  ) : null

  return (
    <div style={style}>
      <Space.Compact style={{ width: '100%' }}>
        {/* 主搜索輸入框 */}
        <Dropdown
          menu={{ items: historyDropdownItems }}
          open={showHistoryDropdown && historyDropdownItems.length > 0}
          onOpenChange={setShowHistoryDropdown}
          placement="bottomLeft"
          trigger={['focus']}
        >
          <Input
            ref={inputRef}
            placeholder={placeholder}
            value={searchValue}
            onChange={handleSearchChange}
            onPressEnter={() => handleSearch()}
            onFocus={() => setShowHistoryDropdown(true)}
            onBlur={() => setTimeout(() => setShowHistoryDropdown(false), 200)}
            size={size}
            disabled={disabled}
            allowClear={allowClear}
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            {...props}
          />
        </Dropdown>

        {/* 過濾器按鈕 */}
        {showFilter && filterOptions.length > 0 && (
          <Dropdown
            menu={{ items: filterDropdownItems }}
            placement="bottomRight"
          >
            <Button 
              icon={<FilterOutlined />}
              size={size}
              disabled={disabled}
              type={activeFilters.length > 0 ? 'primary' : 'default'}
            >
              {activeFilters.length > 0 && (
                <span style={{ marginLeft: '4px' }}>
                  ({activeFilters.length})
                </span>
              )}
            </Button>
          </Dropdown>
        )}

        {/* 搜索按鈕 */}
        {searchButton}
      </Space.Compact>

      {/* 活動過濾器標籤 */}
      {activeFilters.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <Space size="small" wrap>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              已選過濾器:
            </Text>
            {activeFilters.map(filter => {
              const option = filterOptions.find(opt => opt.value === filter)
              return (
                <Tag
                  key={filter}
                  closable
                  onClose={() => handleFilterChange(filter)}
                  color="blue"
                  style={{ fontSize: '12px' }}
                >
                  {option?.label || filter}
                </Tag>
              )
            })}
          </Space>
        </div>
      )}
    </div>
  )
}

export default SearchInput
