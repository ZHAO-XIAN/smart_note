// services/wordService.js
import backendApi from './axiosInstance'

/**
 * 🔧 單字相關 API 服務
 * 對應後端 words 相關的所有端點
 */
class WordService {
  
  // 🔍 搜索相關方法
  
  /**
   * 搜索用戶查詢過的單字
   * @param {string} query - 搜索關鍵字
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @returns {Promise} API 響應
   */
  async searchUserWords(query = '', page = 1, pageSize = 20) {
    try {
      const response = await backendApi.get('/words/search', {
        params: { query, page, page_size: pageSize }
      })
      return response.data
    } catch (error) {
      console.error('🔍 搜索用戶單字失敗:', error)
      throw error
    }
  }

  /**
   * 搜索所有單字（系統單字庫）
   * @param {string} query - 搜索關鍵字
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @returns {Promise} API 響應
   */
  async searchAllWords(query = '', page = 1, pageSize = 20) {
    try {
      const response = await backendApi.get('/words/all/search', {
        params: { query, page, page_size: pageSize }
      })
      return response.data
    } catch (error) {
      console.error('🔍 搜索所有單字失敗:', error)
      throw error
    }
  }

  // 📊 統計相關方法

  /**
   * 獲取熱門單字
   * @param {number} limit - 返回數量限制 (預設: 20)
   * @returns {Promise} API 響應
   */
  async getPopularWords(limit = 20) {
    try {
      const response = await backendApi.get('/words/popular', {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('📊 獲取熱門單字失敗:', error)
      throw error
    }
  }

  /**
   * 獲取最近查詢的單字
   * @param {number} limit - 返回數量限制 (預設: 10)
   * @returns {Promise} API 響應
   */
  async getRecentWords(limit = 10) {
    try {
      const response = await backendApi.get('/words/recent', {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('🕒 獲取最近單字失敗:', error)
      throw error
    }
  }

  /**
   * 獲取高頻單字
   * @param {number} limit - 返回數量限制 (預設: 20)
   * @returns {Promise} API 響應
   */
  async getFrequentWords(limit = 20) {
    try {
      const response = await backendApi.get('/words/frequent', {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('📈 獲取高頻單字失敗:', error)
      throw error
    }
  }

  /**
   * 獲取學習統計
   * @returns {Promise} API 響應
   */
  async getLearningStats() {
    try {
      const response = await backendApi.get('/words/stats/learning')
      return response.data
    } catch (error) {
      console.error('📊 獲取學習統計失敗:', error)
      throw error
    }
  }

  // 📖 詳情相關方法

  /**
   * 獲取單字詳細信息
   * @param {number} wordId - 單字 ID
   * @returns {Promise} API 響應
   */
  async getWordDetail(wordId) {
    try {
      const response = await backendApi.get(`/words/${wordId}/detail`)
      return response.data
    } catch (error) {
      console.error(`📖 獲取單字詳情失敗 (ID: ${wordId}):`, error)
      throw error
    }
  }

  // 🔧 輔助方法

  /**
   * 批量搜索單字（用於單字助手功能）
   * @param {string[]} wordList - 單字列表
   * @returns {Promise} 搜索結果
   */
  async batchSearchWords(wordList) {
    try {
      const searchPromises = wordList.map(word => 
        this.searchAllWords(word, 1, 1)
      )
      const results = await Promise.allSettled(searchPromises)
      
      return results.map((result, index) => ({
        word: wordList[index],
        success: result.status === 'fulfilled',
        data: result.status === 'fulfilled' ? result.value : null,
        error: result.status === 'rejected' ? result.reason : null
      }))
    } catch (error) {
      console.error('🔍 批量搜索單字失敗:', error)
      throw error
    }
  }

  /**
   * 檢查單字是否存在
   * @param {string} word - 單字
   * @returns {Promise<boolean>} 是否存在
   */
  async checkWordExists(word) {
    try {
      const result = await this.searchAllWords(word, 1, 1)
      return result.total_count > 0
    } catch (error) {
      console.error(`🔍 檢查單字存在性失敗 (${word}):`, error)
      return false
    }
  }
}

// 創建單例實例
const wordService = new WordService()

export default wordService
