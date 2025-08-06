// components/common/index.js
/**
 * 🔧 通用組件統一導出
 * 提供統一的組件導入入口
 */

// 加載組件
export { default as LoadingSpinner } from './LoadingSpinner'
export { 
  PageLoading, 
  CardLoading, 
  ButtonLoading, 
  InlineLoading 
} from './LoadingSpinner'

// 錯誤邊界組件
export { default as ErrorBoundary } from './ErrorBoundary'
export { 
  FunctionalErrorBoundary,
  SimpleErrorFallback,
  PageErrorBoundary,
  ComponentErrorBoundary
} from './ErrorBoundary'

// 確認對話框組件
export { default as ConfirmModal } from './ConfirmModal'
export { 
  showConfirm,
  showDeleteConfirm,
  showWarningConfirm,
  showInfoConfirm,
  useConfirm
} from './ConfirmModal'

// 搜索輸入框組件
export { default as SearchInput } from './SearchInput'

// 分頁組件
export { default as PaginationBar } from './PaginationBar'
export { 
  CompactPaginationBar,
  MobilePaginationBar,
  TablePaginationBar
} from './PaginationBar'

// 空狀態組件
export { default as EmptyState } from './EmptyState'
export { 
  SearchEmptyState,
  WordBooksEmptyState,
  HistoryEmptyState,
  FavoritesEmptyState,
  WordsEmptyState,
  ErrorEmptyState,
  NetworkEmptyState
} from './EmptyState'
