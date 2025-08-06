// src/contexts/WordContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { wordService, wordHistoryService, wordBookService } from '../services'

// Word 狀態的初始值
const initialState = {
  // 搜索相關
  searchResults: [],
  searchQuery: '',
  searchLoading: false,
  
  // 熱門和最近單字
  popularWords: [],
  recentWords: [],
  
  // 搜索歷史
  searchHistory: [],
  
  // 收藏
  favoriteWords: [],
  
  // 單字本
  wordBooks: [],
  
  // UI 狀態
  selectedWordBook: null,
  currentWord: null,
  
  // 錯誤狀態
  error: null,
  loading: false
}

// Word 動作類型
const WordActions = {
  // 搜索相關
  SET_SEARCH_LOADING: 'SET_SEARCH_LOADING',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  SET_SEARCH_QUERY: 'SET_SEARCH_QUERY',
  
  // 數據獲取
  SET_POPULAR_WORDS: 'SET_POPULAR_WORDS',
  SET_RECENT_WORDS: 'SET_RECENT_WORDS',
  SET_SEARCH_HISTORY: 'SET_SEARCH_HISTORY',
  SET_FAVORITE_WORDS: 'SET_FAVORITE_WORDS',
  SET_WORD_BOOKS: 'SET_WORD_BOOKS',
  
  // 操作
  ADD_TO_FAVORITES: 'ADD_TO_FAVORITES',
  REMOVE_FROM_FAVORITES: 'REMOVE_FROM_FAVORITES',
  ADD_TO_SEARCH_HISTORY: 'ADD_TO_SEARCH_HISTORY',
  
  // UI 狀態
  SET_SELECTED_WORD_BOOK: 'SET_SELECTED_WORD_BOOK',
  SET_CURRENT_WORD: 'SET_CURRENT_WORD',
  
  // 錯誤處理
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LOADING: 'SET_LOADING'
}

// Word reducer
const wordReducer = (state, action) => {
  switch (action.type) {
    case WordActions.SET_SEARCH_LOADING:
      return {
        ...state,
        searchLoading: action.payload
      }
      
    case WordActions.SET_SEARCH_RESULTS:
      return {
        ...state,
        searchResults: Array.isArray(action.payload) ? action.payload : [],
        searchLoading: false,
        error: null
      }
      
    case WordActions.SET_SEARCH_QUERY:
      return {
        ...state,
        searchQuery: action.payload
      }
      
    case WordActions.SET_POPULAR_WORDS:
      return {
        ...state,
        popularWords: Array.isArray(action.payload) ? action.payload : []
      }
      
    case WordActions.SET_RECENT_WORDS:
      return {
        ...state,
        recentWords: Array.isArray(action.payload) ? action.payload : []
      }
      
    case WordActions.SET_SEARCH_HISTORY:
      return {
        ...state,
        searchHistory: Array.isArray(action.payload) ? action.payload : []
      }
      
    case WordActions.SET_FAVORITE_WORDS:
      return {
        ...state,
        favoriteWords: Array.isArray(action.payload) ? action.payload : []
      }
      
    case WordActions.SET_WORD_BOOKS:
      console.log('🔄 Reducer: SET_WORD_BOOKS 收到 payload:', action.payload)
      const wordBooks = Array.isArray(action.payload) ? action.payload : []
      console.log('📚 Reducer: 處理後的 wordBooks:', wordBooks)
      return {
        ...state,
        wordBooks: wordBooks
      }
      
    case WordActions.ADD_TO_FAVORITES:
      return {
        ...state,
        favoriteWords: [...(Array.isArray(state.favoriteWords) ? state.favoriteWords : []), action.payload]
      }
      
    case WordActions.REMOVE_FROM_FAVORITES:
      return {
        ...state,
        favoriteWords: (Array.isArray(state.favoriteWords) ? state.favoriteWords : []).filter(word => word.word !== action.payload)
      }
      
    case WordActions.ADD_TO_SEARCH_HISTORY:
      return {
        ...state,
        searchHistory: [action.payload, ...(Array.isArray(state.searchHistory) ? state.searchHistory : [])].slice(0, 50) // 保留最近50條記錄
      }
      
    case WordActions.SET_SELECTED_WORD_BOOK:
      return {
        ...state,
        selectedWordBook: action.payload
      }
      
    case WordActions.SET_CURRENT_WORD:
      return {
        ...state,
        currentWord: action.payload
      }
      
    case WordActions.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
        searchLoading: false
      }
      
    case WordActions.CLEAR_ERROR:
      return {
        ...state,
        error: null
      }
      
    case WordActions.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      }
      
    default:
      return state
  }
}

// Word Context
const WordContext = createContext()

// Word Provider 組件
export const WordProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wordReducer, initialState)

  // 在Provider挂载时初始化数据
  useEffect(() => {
    initializeData()
  }, [])

  // 初始化數據加載
  const initializeData = async () => {
    dispatch({ type: WordActions.SET_LOADING, payload: true })
    
    try {
      await Promise.all([
        loadPopularWords(),
        loadRecentWords(),
        loadSearchHistory(),
        loadFavoriteWords(),
        loadWordBooks()
      ])
    } catch (error) {
      dispatch({ type: WordActions.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: WordActions.SET_LOADING, payload: false })
    }
  }

  // 加載熱門單字
  const loadPopularWords = async () => {
    try {
      const words = await wordService.getPopularWords(20)
      dispatch({ type: WordActions.SET_POPULAR_WORDS, payload: words })
    } catch (error) {
      console.error('Failed to load popular words:', error)
    }
  }

  // 加載最近單字
  const loadRecentWords = async () => {
    try {
      const words = await wordService.getRecentWords(10)
      dispatch({ type: WordActions.SET_RECENT_WORDS, payload: words })
    } catch (error) {
      console.error('Failed to load recent words:', error)
    }
  }

  // 加載搜索歷史
  const loadSearchHistory = async () => {
    try {
      const history = await wordHistoryService.getWordHistory(1, 20)
      dispatch({ type: WordActions.SET_SEARCH_HISTORY, payload: history })
    } catch (error) {
      console.error('Failed to load search history:', error)
    }
  }

  // 加載收藏單字
  const loadFavoriteWords = async () => {
    try {
      console.log('🔄 WordContext: 開始加載收藏單字...')
      const response = await wordHistoryService.getFavorites(1, 100) // 獲取更多收藏
      console.log('⭐ WordContext: 收到的收藏數據:', response)
      console.log('⭐ WordContext: 響應類型:', typeof response)
      console.log('⭐ WordContext: 響應鍵:', response ? Object.keys(response) : 'null/undefined')
      
      // 根據後端API結構提取實際的收藏數據
      const rawFavorites = response.favorites || response.data || response || []
      console.log('⭐ WordContext: 提取的原始收藏數據:', rawFavorites)
      console.log('⭐ WordContext: 原始數據類型:', typeof rawFavorites)
      console.log('⭐ WordContext: 原始數據是否為數組:', Array.isArray(rawFavorites))
      
      // 確保數據是數組格式
      const favorites = Array.isArray(rawFavorites) ? rawFavorites : []
      console.log('⭐ WordContext: 處理後的收藏數據:', favorites)
      console.log('⭐ WordContext: 處理後數據長度:', favorites.length)
      
      // 檢查第一個項目的結構
      if (favorites.length > 0) {
        console.log('⭐ WordContext: 第一個收藏項目結構:', favorites[0])
        console.log('⭐ WordContext: 第一個項目欄位:', Object.keys(favorites[0]))
      }
      
      dispatch({ type: WordActions.SET_FAVORITE_WORDS, payload: favorites })
      console.log('✅ WordContext: 已派發 SET_FAVORITE_WORDS action，數據長度:', favorites.length)
    } catch (error) {
      console.error('❌ WordContext: Failed to load favorite words:', error)
    }
  }

  // 加載單字本
  const loadWordBooks = async () => {
    try {
      console.log('🔄 WordContext: 開始加載單字本...')
      const response = await wordBookService.getWordBooks()
      console.log('📚 WordContext: 收到的 response 數據:', response)
      
      // 後端返回的數據結構: { wordbooks: [...], total_count: ..., page: ..., page_size: ... }
      const rawBooks = response.wordbooks || []
      console.log('📚 WordContext: 提取的 rawBooks 數據:', rawBooks)
      
      // 轉換數據格式以匹配前端期望
      const books = rawBooks.map(book => ({
        id: book.id,
        name: book.name,
        description: book.description || '',
        category: book.category || 'other',
        tags: book.tags || [],
        totalWords: book.word_count || 0,
        masteredWords: book.mastered_count || 0,
        favoriteWords: book.favorite_count || 0,
        createdAt: book.created_at,
        updatedAt: book.updated_at,
        color: book.color || '#1890ff',
        isPublic: book.is_public || false
      }))
      
      console.log('📚 WordContext: 轉換後的 books 數據:', books)
      dispatch({ type: WordActions.SET_WORD_BOOKS, payload: books })
      console.log('✅ WordContext: 已派發 SET_WORD_BOOKS action')
    } catch (error) {
      console.error('❌ WordContext: Failed to load word books:', error)
    }
  }

  // 搜索單字
  const searchWords = async (query, options = {}) => {
    dispatch({ type: WordActions.SET_SEARCH_LOADING, payload: true })
    dispatch({ type: WordActions.SET_SEARCH_QUERY, payload: query })
    
    try {
      const results = await wordService.searchUserWords(query, options.page, options.pageSize)
      dispatch({ type: WordActions.SET_SEARCH_RESULTS, payload: results })
      
      // 添加到搜索歷史
      const historyEntry = {
        query,
        timestamp: new Date().toISOString(),
        resultCount: results.length
      }
      dispatch({ type: WordActions.ADD_TO_SEARCH_HISTORY, payload: historyEntry })
      
      return results
    } catch (error) {
      dispatch({ type: WordActions.SET_ERROR, payload: error.message })
      throw error
    }
  }

  // 添加到收藏
  const addToFavorites = async (word) => {
    try {
      console.log('🎯 WordContext: 準備添加收藏', word)
      await wordHistoryService.addFavorite(word)
      dispatch({ type: WordActions.ADD_TO_FAVORITES, payload: word })
      return true
    } catch (error) {
      console.error('❌ WordContext: 添加收藏失敗', error)
      console.error('錯誤詳情:', error.response?.data)
      
      // 如果是已經收藏的錯誤，重新加載收藏列表並拋出特殊錯誤
      if (error.response?.status === 400 && error.response?.data?.detail?.includes('已在收藏清單中')) {
        console.log('Word is already favorited, refreshing favorites list')
        await loadFavoriteWords()
        // 拋出一個特殊的錯誤，讓上層可以處理並顯示適當的消息
        const duplicateError = new Error('該單字已在收藏清單中')
        duplicateError.isDuplicate = true
        throw duplicateError
      }
      
      // 檢查是否是數據格式錯誤
      if (error.response?.status === 400) {
        console.error('🔍 可能的數據格式問題:', word)
        dispatch({ type: WordActions.SET_ERROR, payload: '數據格式錯誤，請檢查單字信息' })
      } else {
        dispatch({ type: WordActions.SET_ERROR, payload: error.message })
      }
      throw error // 拋出原始錯誤
    }
  }

  // 從收藏中移除
  const removeFromFavorites = async (wordText) => {
    try {
      await wordHistoryService.removeFavorite(wordText)
      dispatch({ type: WordActions.REMOVE_FROM_FAVORITES, payload: wordText })
      return true
    } catch (error) {
      dispatch({ type: WordActions.SET_ERROR, payload: error.message })
      return false
    }
  }

  // 添加到單字本
  const addToWordBook = async (wordBookId, word) => {
    try {
      await wordBookService.addWordToBook(wordBookId, word)
      // 重新加載單字本數據
      await loadWordBooks()
      return true
    } catch (error) {
      dispatch({ type: WordActions.SET_ERROR, payload: error.message })
      return false
    }
  }

  // 創建新單字本
  const createWordBook = async (wordBookData) => {
    try {
      const newBook = await wordBookService.createWordBook(wordBookData)
      // 重新加載單字本數據
      await loadWordBooks()
      return newBook
    } catch (error) {
      // 從錯誤響應中提取詳細信息
      let errorMessage = '創建失敗'
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || error.response.data.detail || errorMessage
      } else if (error.message) {
        errorMessage = error.message
      }
      
      dispatch({ type: WordActions.SET_ERROR, payload: errorMessage })
      throw error // 重新拋出錯誤，讓組件能夠捕獲
    }
  }

  // 更新單字本
  const updateWordBook = async (wordBookId, updateData) => {
    try {
      const updatedBook = await wordBookService.updateWordBook(wordBookId, updateData)
      
      // 重新加載單字本列表以獲取最新數據
      await loadWordBooks()
      
      return updatedBook
    } catch (error) {
      let errorMessage = '更新失敗'
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || error.response.data.detail || errorMessage
      } else if (error.message) {
        errorMessage = error.message
      }
      
      dispatch({ type: WordActions.SET_ERROR, payload: errorMessage })
      throw error
    }
  }

  // 刪除單字本
  const deleteWordBook = async (wordBookId) => {
    try {
      await wordBookService.deleteWordBook(wordBookId)
      
      // 重新加載單字本列表以獲取最新數據
      await loadWordBooks()
      
      return true
    } catch (error) {
      let errorMessage = '刪除失敗，請重試'
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || error.response.data.detail || errorMessage
      } else if (error.message) {
        errorMessage = error.message
      }
      
      dispatch({ type: WordActions.SET_ERROR, payload: errorMessage })
      throw error
    }
  }

  // 檢查單字是否已收藏
  const isWordFavorited = (wordText) => {
    if (!Array.isArray(state.favoriteWords)) {
      return false
    }
    return state.favoriteWords.some(word => word.word === wordText)
  }

  // 切換收藏狀態
  const toggleFavorite = async (word) => {
    const isFavorited = isWordFavorited(word.word)
    if (isFavorited) {
      return await removeFromFavorites(word.word)
    } else {
      return await addToFavorites(word)
    }
  }

  // 添加到搜索歷史
  const addToSearchHistory = async (query) => {
    try {
      const historyEntry = {
        query,
        timestamp: new Date().toISOString(),
        words: query // 添加 words 字段，以符合 SearchHistoryCard 的期望
      }
      dispatch({ type: WordActions.ADD_TO_SEARCH_HISTORY, payload: historyEntry })
      return true
    } catch (error) {
      dispatch({ type: WordActions.SET_ERROR, payload: error.message })
      return false
    }
  }

  // 清除錯誤
  const clearError = () => {
    dispatch({ type: WordActions.CLEAR_ERROR })
  }

  // 設置當前選中的單字本
  const setSelectedWordBook = (wordBookId) => {
    dispatch({ type: WordActions.SET_SELECTED_WORD_BOOK, payload: wordBookId })
  }

  // 設置當前單字
  const setCurrentWord = (word) => {
    dispatch({ type: WordActions.SET_CURRENT_WORD, payload: word })
  }

  // Context 值
  const contextValue = {
    // 狀態
    state,
    ...state,
    
    // 操作函數
    initializeData,
    searchWords,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    addToSearchHistory,
    addToWordBook,
    createWordBook,
    updateWordBook,
    deleteWordBook,
    isWordFavorited,
    clearError,
    setSelectedWordBook,
    setCurrentWord,
    
    // 重新加載函數
    loadPopularWords,
    loadRecentWords,
    loadSearchHistory,
    loadFavoriteWords,
    loadWordBooks
  }

  return (
    <WordContext.Provider value={contextValue}>
      {children}
    </WordContext.Provider>
  )
}

// useWord Hook
export const useWord = () => {
  const context = useContext(WordContext)
  if (!context) {
    throw new Error('useWord must be used within a WordProvider')
  }
  return context
}

export default WordContext
