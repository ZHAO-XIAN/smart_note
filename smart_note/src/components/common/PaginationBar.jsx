// components/common/PaginationBar.jsx
import React from 'react'
import { Pagination, Space, Select, Typography, Divider } from 'antd'
import { 
  LeftOutlined, 
  RightOutlined, 
  DoubleLeftOutlined, 
  DoubleRightOutlined 
} from '@ant-design/icons'

const { Text } = Typography
const { Option } = Select

/**
 * 📄 分頁組件
 * 提供統一的分頁功能，包含頁面大小選擇、跳轉等功能
 */

const PaginationBar = ({
  current = 1,
  total = 0,
  pageSize = 20,
  pageSizeOptions = ['10', '20', '50', '100'],
  showSizeChanger = true,
  showQuickJumper = true,
  showTotal = true,
  onChange,
  onShowSizeChange,
  size = 'default',
  simple = false,
  hideOnSinglePage = false,
  disabled = false,
  responsive = true,
  style = {},
  className = '',
  ...props
}) => {
  // 計算總頁數
  const totalPages = Math.ceil(total / pageSize)
  
  // 計算當前顯示的項目範圍
  const startItem = total > 0 ? (current - 1) * pageSize + 1 : 0
  const endItem = Math.min(current * pageSize, total)

  // 處理頁碼變化
  const handlePageChange = (page, size) => {
    if (onChange) {
      onChange(page, size)
    }
  }

  // 處理頁面大小變化
  const handleSizeChange = (current, size) => {
    if (onShowSizeChange) {
      onShowSizeChange(current, size)
    } else if (onChange) {
      // 如果沒有 onShowSizeChange，使用 onChange
      onChange(1, size) // 頁面大小變化時回到第一頁
    }
  }

  // 自定義顯示總數的函數
  const showTotalFunction = (total, range) => {
    return (
      <Text type="secondary" style={{ fontSize: '14px' }}>
        顯示 <Text strong>{range[0]}</Text> - <Text strong>{range[1]}</Text> 項，
        共 <Text strong>{total}</Text> 項
      </Text>
    )
  }

  // 自定義頁面大小選擇器
  const pageSizeSelector = showSizeChanger && (
    <Space align="center">
      <Text type="secondary" style={{ fontSize: '14px' }}>
        每頁顯示
      </Text>
      <Select
        size={size}
        value={pageSize}
        onChange={(value) => handleSizeChange(current, value)}
        disabled={disabled}
        style={{ minWidth: '80px' }}
      >
        {pageSizeOptions.map(option => (
          <Option key={option} value={Number(option)}>
            {option} 項
          </Option>
        ))}
      </Select>
    </Space>
  )

  // 如果只有一頁且設置了隱藏，則不顯示分頁
  if (hideOnSinglePage && totalPages <= 1) {
    return null
  }

  // 簡單模式
  if (simple) {
    return (
      <div style={{ textAlign: 'center', ...style }} className={className}>
        <Space split={<Divider type="vertical" />} size="large">
          {showTotal && (
            <Text type="secondary" style={{ fontSize: '14px' }}>
              {startItem}-{endItem} / {total}
            </Text>
          )}
          <Pagination
            simple
            current={current}
            total={total}
            pageSize={pageSize}
            onChange={handlePageChange}
            size={size}
            disabled={disabled}
            {...props}
          />
          {pageSizeSelector}
        </Space>
      </div>
    )
  }

  // 完整模式
  return (
    <div 
      style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        ...style 
      }} 
      className={className}
    >
      {/* 左側信息 */}
      <div style={{ flex: '0 0 auto' }}>
        {showTotal && (
          <Space>
            {pageSizeSelector}
            {showSizeChanger && <Divider type="vertical" />}
            <Text type="secondary" style={{ fontSize: '14px' }}>
              顯示第 <Text strong>{startItem}</Text> - <Text strong>{endItem}</Text> 項，
              共 <Text strong>{total}</Text> 項
            </Text>
          </Space>
        )}
      </div>

      {/* 右側分頁器 */}
      <div style={{ flex: '0 0 auto' }}>
        <Pagination
          current={current}
          total={total}
          pageSize={pageSize}
          onChange={handlePageChange}
          onShowSizeChange={handleSizeChange}
          showSizeChanger={false} // 我們使用自定義的頁面大小選擇器
          showQuickJumper={showQuickJumper}
          showTotal={false} // 我們使用自定義的總數顯示
          size={size}
          disabled={disabled}
          responsive={responsive}
          itemRender={(page, type, originalElement) => {
            // 自定義分頁項渲染
            switch (type) {
              case 'prev':
                return (
                  <a>
                    <LeftOutlined />
                  </a>
                )
              case 'next':
                return (
                  <a>
                    <RightOutlined />
                  </a>
                )
              case 'jump-prev':
                return (
                  <a>
                    <DoubleLeftOutlined />
                  </a>
                )
              case 'jump-next':
                return (
                  <a>
                    <DoubleRightOutlined />
                  </a>
                )
              default:
                return originalElement
            }
          }}
          {...props}
        />
      </div>
    </div>
  )
}

// 緊湊型分頁組件
export const CompactPaginationBar = (props) => (
  <PaginationBar
    {...props}
    size="small"
    showSizeChanger={false}
    showQuickJumper={false}
    simple={false}
    style={{ 
      justifyContent: 'center',
      ...props.style 
    }}
  />
)

// 移動端分頁組件
export const MobilePaginationBar = (props) => (
  <PaginationBar
    {...props}
    simple={true}
    size="small"
    showQuickJumper={false}
    style={{ 
      textAlign: 'center',
      ...props.style 
    }}
  />
)

// 表格分頁組件
export const TablePaginationBar = (props) => (
  <PaginationBar
    {...props}
    showTotal={true}
    showSizeChanger={true}
    showQuickJumper={true}
    pageSizeOptions={['10', '20', '50', '100']}
    style={{
      marginTop: '16px',
      ...props.style
    }}
  />
)

export default PaginationBar
