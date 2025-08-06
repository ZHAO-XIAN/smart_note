// components/common/ConfirmModal.jsx
import React from 'react'
import { Modal, Button, Space, Typography } from 'antd'
import { 
  ExclamationCircleOutlined, 
  DeleteOutlined, 
  QuestionCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'

const { Text } = Typography

/**
 * 🔔 確認對話框組件
 * 提供統一的確認操作界面
 */

const ConfirmModal = ({
  open,
  title = '確認操作',
  content,
  type = 'confirm', // confirm, delete, warning, info
  onConfirm,
  onCancel,
  confirmText = '確認',
  cancelText = '取消',
  confirmLoading = false,
  width = 416,
  centered = true,
  ...props
}) => {
  // 根據類型設置圖標和顏色
  const getTypeConfig = () => {
    switch (type) {
      case 'delete':
        return {
          icon: <DeleteOutlined style={{ color: '#ff4d4f' }} />,
          confirmButtonProps: { danger: true, type: 'primary' },
          title: title || '確認刪除'
        }
      case 'warning':
        return {
          icon: <WarningOutlined style={{ color: '#faad14' }} />,
          confirmButtonProps: { type: 'primary' },
          title: title || '警告'
        }
      case 'info':
        return {
          icon: <InfoCircleOutlined style={{ color: '#1890ff' }} />,
          confirmButtonProps: { type: 'primary' },
          title: title || '信息'
        }
      default:
        return {
          icon: <QuestionCircleOutlined style={{ color: '#1890ff' }} />,
          confirmButtonProps: { type: 'primary' },
          title: title || '確認操作'
        }
    }
  }

  const typeConfig = getTypeConfig()

  return (
    <Modal
      open={open}
      title={
        <Space>
          {typeConfig.icon}
          <span>{typeConfig.title}</span>
        </Space>
      }
      width={width}
      centered={centered}
      onCancel={onCancel}
      footer={
        <Space>
          <Button onClick={onCancel}>
            {cancelText}
          </Button>
          <Button
            {...typeConfig.confirmButtonProps}
            loading={confirmLoading}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </Space>
      }
      {...props}
    >
      <div style={{ padding: '16px 0' }}>
        {typeof content === 'string' ? (
          <Text>{content}</Text>
        ) : (
          content
        )}
      </div>
    </Modal>
  )
}

// 使用 Modal.confirm 的快捷方法
export const showConfirm = ({
  title = '確認操作',
  content,
  onOk,
  onCancel,
  type = 'confirm',
  okText = '確認',
  cancelText = '取消',
  ...props
}) => {
  const typeConfig = {
    confirm: {
      icon: <QuestionCircleOutlined />,
      okType: 'primary'
    },
    delete: {
      icon: <ExclamationCircleOutlined />,
      okType: 'danger',
      title: title || '確認刪除',
      okText: okText || '刪除'
    },
    warning: {
      icon: <WarningOutlined />,
      okType: 'primary'
    },
    info: {
      icon: <InfoCircleOutlined />,
      okType: 'primary'
    }
  }

  const config = typeConfig[type] || typeConfig.confirm

  Modal.confirm({
    title: config.title || title,
    icon: config.icon,
    content: content,
    okText: config.okText || okText,
    cancelText,
    okType: config.okType,
    onOk,
    onCancel,
    centered: true,
    ...props
  })
}

// 預定義的確認對話框
export const showDeleteConfirm = ({
  title = '確認刪除',
  content = '刪除後無法恢復，您確定要刪除嗎？',
  onOk,
  onCancel,
  ...props
}) => {
  return showConfirm({
    type: 'delete',
    title,
    content,
    onOk,
    onCancel,
    ...props
  })
}

export const showWarningConfirm = ({
  title = '警告',
  content,
  onOk,
  onCancel,
  ...props
}) => {
  return showConfirm({
    type: 'warning',
    title,
    content,
    onOk,
    onCancel,
    ...props
  })
}

export const showInfoConfirm = ({
  title = '信息確認',
  content,
  onOk,
  onCancel,
  ...props
}) => {
  return showConfirm({
    type: 'info',
    title,
    content,
    onOk,
    onCancel,
    ...props
  })
}

// Hook 形式的確認對話框
export const useConfirm = () => {
  const [modalConfig, setModalConfig] = React.useState({
    open: false,
    title: '',
    content: '',
    type: 'confirm',
    onConfirm: () => {},
    confirmLoading: false
  })

  const showModal = (config) => {
    setModalConfig({
      open: true,
      confirmLoading: false,
      ...config
    })
  }

  const hideModal = () => {
    setModalConfig(prev => ({ ...prev, open: false }))
  }

  const handleConfirm = async () => {
    try {
      setModalConfig(prev => ({ ...prev, confirmLoading: true }))
      await modalConfig.onConfirm()
      hideModal()
    } catch (error) {
      console.error('確認操作失敗:', error)
    } finally {
      setModalConfig(prev => ({ ...prev, confirmLoading: false }))
    }
  }

  const ConfirmModalComponent = () => (
    <ConfirmModal
      {...modalConfig}
      onConfirm={handleConfirm}
      onCancel={hideModal}
    />
  )

  return {
    showConfirm: showModal,
    hideConfirm: hideModal,
    ConfirmModal: ConfirmModalComponent
  }
}

export default ConfirmModal
