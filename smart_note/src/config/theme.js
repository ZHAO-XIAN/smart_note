// config/theme.js
/**
 * 🎨 Ant Design 主題配置
 * 統一管理應用的視覺風格和主題設定
 */

export const antdTheme = {
  token: {
    // 主色調配置
    colorPrimary: '#1890ff',      // 主要藍色
    colorSuccess: '#52c41a',      // 成功綠色
    colorWarning: '#faad14',      // 警告橙色
    colorError: '#ff4d4f',        // 錯誤紅色
    colorInfo: '#1890ff',         // 信息藍色

    // 字體配置
    fontFamily: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif`,
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    fontSizeXL: 20,

    // 圓角配置
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,

    // 間距配置
    margin: 16,
    marginLG: 24,
    marginSM: 12,
    marginXS: 8,
    marginXXS: 4,

    // 陰影配置
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    boxShadowSecondary: '0 4px 12px rgba(0, 0, 0, 0.15)',

    // 動畫配置
    motionDurationFast: '0.1s',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.3s',
  },

  // 組件級別的主題配置
  components: {
    // 按鈕組件
    Button: {
      borderRadius: 6,
      fontWeight: 500,
      controlHeight: 36,
      controlHeightLG: 40,
      controlHeightSM: 28,
    },

    // 輸入框組件
    Input: {
      borderRadius: 6,
      controlHeight: 36,
      controlHeightLG: 40,
      controlHeightSM: 28,
    },

    // 卡片組件
    Card: {
      borderRadius: 8,
      headerBg: '#fafafa',
      paddingLG: 24,
    },

    // 表格組件
    Table: {
      borderRadius: 6,
      headerBg: '#fafafa',
      headerSortActiveBg: '#f0f0f0',
    },

    // 菜單組件
    Menu: {
      borderRadius: 6,
      itemBorderRadius: 6,
      subMenuItemBorderRadius: 6,
    },

    // 通知組件
    Notification: {
      borderRadius: 8,
    },

    // 模態框組件
    Modal: {
      borderRadius: 8,
    },

    // 抽屜組件
    Drawer: {
      borderRadius: 8,
    },
  },

  // 算法配置
  algorithm: [], // 可以添加 theme.darkAlgorithm 實現暗色主題
}

// 顏色配置常量
export const colors = {
  primary: '#1890ff',
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff',
  
  // 語義化顏色
  text: '#262626',
  textSecondary: '#8c8c8c',
  textDisabled: '#bfbfbf',
  border: '#d9d9d9',
  borderLight: '#f0f0f0',
  background: '#ffffff',
  backgroundSecondary: '#fafafa',
  backgroundGray: '#f5f5f5',

  // 學習相關顏色
  mastery: {
    1: '#ff4d4f',  // 不熟悉 - 紅色
    2: '#faad14',  // 稍微熟悉 - 橙色
    3: '#1890ff',  // 一般熟悉 - 藍色
    4: '#52c41a',  // 很熟悉 - 綠色
    5: '#722ed1',  // 非常熟悉 - 紫色
  },

  // 圖表顏色配置
  chart: [
    '#1890ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1',
    '#fa541c', '#13c2c2', '#eb2f96', '#f5222d', '#a0d911'
  ],
}

// 響應式斷點配置
export const breakpoints = {
  xs: '480px',
  sm: '576px',
  md: '768px',
  lg: '992px',
  xl: '1200px',
  xxl: '1600px',
}

// Z-index 層級配置
export const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
}

export default antdTheme
