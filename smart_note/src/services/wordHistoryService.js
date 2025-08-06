// services/wordHistoryService.js
import backendApi from './axiosInstance'

/**
 * 📖 單字歷史相關 API 服務
 * 對應後端 history 相關的所有端點
 */
class WordHistoryService {
  
  // 📚 歷史查詢方法
  
  /**
   * 獲取用戶單字查詢歷史
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @param {string} filter - 過濾條件 (預設: '')
   * @returns {Promise} API 響應
   */
  async getWordHistory(page = 1, pageSize = 20, filter = '') {
    try {
      const params = { page, page_size: pageSize }
      if (filter) {
        params.word_filter = filter
      }
      
      const response = await backendApi.get('/history/words', { params })
      return response.data
    } catch (error) {
      console.error('📖 獲取單字歷史失敗:', error)
      throw error
    }
  }

  /**
   * 獲取最近查詢記錄
   * @param {number} limit - 返回數量限制 (預設: 10)
   * @returns {Promise} API 響應
   */
  async getRecentHistory(limit = 10) {
    try {
      const response = await backendApi.get('/history/recent', {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('🕒 獲取最近歷史失敗:', error)
      throw error
    }
  }

  /**
   * 獲取歷史統計數據
   * @returns {Promise} API 響應
   */
  async getHistoryStats() {
    try {
      const response = await backendApi.get('/history/stats')
      return response.data
    } catch (error) {
      console.error('📊 獲取歷史統計失敗:', error)
      throw error
    }
  }

  // ⭐ 收藏功能方法

  /**
   * 獲取收藏單字列表
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @returns {Promise} API 響應
   */
  async getFavorites(page = 1, pageSize = 20) {
    try {
      const response = await backendApi.get('/history/favorites', {
        params: { page, page_size: pageSize }
      })
      return response.data
    } catch (error) {
      console.error('⭐ 獲取收藏列表失敗:', error)
      throw error
    }
  }

  /**
   * 添加單字到收藏
   * @param {Object} wordData - 單字數據
   * @param {string} wordData.word - 單字
   * @param {string} wordData.translation - 翻譯
   * @param {string} [wordData.ex_sentence] - 例句
   * @param {string[]} [wordData.similar_words] - 相關單字
   * @returns {Promise} API 響應
   */
  async addFavorite(wordData) {
    try {
      console.log('🔍 準備發送收藏請求:', wordData)
      
      // 確保數據格式正確
      const requestData = {
        word: wordData.word || '',
        translation: wordData.translation || '',
        ex_sentence: wordData.ex_sentence || null,
        similar_words: Array.isArray(wordData.similar_words) ? wordData.similar_words : []
      }
      
      console.log('📤 發送的請求數據:', requestData)
      
      const response = await backendApi.post('/history/favorite', requestData)
      console.log(`⭐ 添加收藏成功: ${wordData.word}`)
      return response.data
    } catch (error) {
      console.error(`⭐ 添加收藏失敗 (${wordData.word}):`, error)
      console.error('錯誤詳情:', error.response?.data)
      throw error
    }
  }

  /**
   * 從收藏中移除單字
   * @param {string} word - 要移除的單字
   * @returns {Promise} API 響應
   */
  async removeFavorite(word) {
    try {
      const response = await backendApi.delete(`/history/favorite/${encodeURIComponent(word)}`)
      console.log(`🗑️ 移除收藏成功: ${word}`)
      return response.data
    } catch (error) {
      console.error(`🗑️ 移除收藏失敗 (${word}):`, error)
      throw error
    }
  }

  /**
   * 檢查單字是否已收藏
   * @param {string} word - 單字
   * @returns {Promise<boolean>} 是否已收藏
   */
  async isFavorited(word) {
    try {
      const favorites = await this.getFavorites(1, 100) // 獲取前100個收藏
      return favorites.favorites?.some(fav => fav.word === word) || false
    } catch (error) {
      console.error(`⭐ 檢查收藏狀態失敗 (${word}):`, error)
      return false
    }
  }

  /**
   * 切換收藏狀態
   * @param {string} word - 單字
   * @param {string} translation - 翻譯
   * @param {Object} [extraData] - 額外數據
   * @returns {Promise} 操作結果
   */
  async toggleFavorite(word, translation, extraData = {}) {
    try {
      const isFav = await this.isFavorited(word)
      
      if (isFav) {
        await this.removeFavorite(word)
        return { action: 'removed', word, isFavorited: false }
      } else {
        await this.addFavorite({
          word,
          translation,
          ...extraData
        })
        return { action: 'added', word, isFavorited: true }
      }
    } catch (error) {
      console.error(`⭐ 切換收藏狀態失敗 (${word}):`, error)
      throw error
    }
  }

  // 🔧 輔助方法

  /**
   * 獲取學習進度統計
   * @param {number} days - 統計天數 (預設: 30)
   * @returns {Promise} 學習進度數據
   */
  async getLearningProgress(days = 30) {
    try {
      const stats = await this.getHistoryStats()
      const history = await this.getWordHistory(1, days * 10) // 估算數量
      
      return {
        totalWords: stats.total_words || 0,
        totalQueries: stats.total_queries || 0,
        recentProgress: history.records || [],
        averagePerDay: Math.round((stats.total_queries || 0) / days)
      }
    } catch (error) {
      console.error('📈 獲取學習進度失敗:', error)
      throw error
    }
  }

  /**
   * 搜索歷史記錄
   * @param {string} keyword - 搜索關鍵字
   * @param {number} limit - 返回數量限制
   * @returns {Promise} 搜索結果
   */
  async searchHistory(keyword, limit = 20) {
    try {
      return await this.getWordHistory(1, limit, keyword)
    } catch (error) {
      console.error(`🔍 搜索歷史記錄失敗 (${keyword}):`, error)
      throw error
    }
  }

  /**
   * 批量檢查收藏狀態
   * @param {string[]} words - 單字列表
   * @returns {Promise} 收藏狀態映射
   */
  async batchCheckFavorites(words) {
    try {
      const favorites = await this.getFavorites(1, 1000) // 獲取所有收藏
      const favoriteWords = new Set(
        favorites.favorites?.map(fav => fav.word) || []
      )
      
      return words.reduce((acc, word) => {
        acc[word] = favoriteWords.has(word)
        return acc
      }, {})
    } catch (error) {
      console.error('⭐ 批量檢查收藏狀態失敗:', error)
      // 返回所有單字都未收藏的狀態
      return words.reduce((acc, word) => {
        acc[word] = false
        return acc
      }, {})
    }
  }
}

// 創建單例實例
const wordHistoryService = new WordHistoryService()

export default wordHistoryService
