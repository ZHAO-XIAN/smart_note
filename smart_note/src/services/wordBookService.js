// services/wordBookService.js
import backendApi from './axiosInstance'

/**
 * 📚 單字本相關 API 服務
 * 對應後端 wordbooks 相關的所有端點
 */
class WordBookService {
  
  // 📚 單字本 CRUD 操作
  
  /**
   * 獲取用戶的單字本列表
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @returns {Promise} API 響應
   */
  async getWordBooks(page = 1, pageSize = 20) {
    try {
      const response = await backendApi.get('/wordbooks/', {
        params: { page, page_size: pageSize }
      })
      return response.data
    } catch (error) {
      console.error('📚 獲取單字本列表失敗:', error)
      throw error
    }
  }

  /**
   * 創建新的單字本
   * @param {Object} wordBookData - 單字本數據
   * @param {string} wordBookData.name - 單字本名稱
   * @param {string} [wordBookData.description] - 單字本描述
   * @returns {Promise} API 響應
   */
  async createWordBook(wordBookData) {
    try {
      const response = await backendApi.post('/wordbooks/', wordBookData)
      console.log(`📚 創建單字本成功: ${wordBookData.name}`)
      return response.data
    } catch (error) {
      console.error(`📚 創建單字本失敗 (${wordBookData.name}):`, error)
      throw error
    }
  }

  /**
   * 獲取單字本詳細信息
   * @param {number} wordBookId - 單字本 ID
   * @param {number} page - 頁碼 (預設: 1)
   * @param {number} pageSize - 每頁數量 (預設: 20)
   * @returns {Promise} API 響應
   */
  async getWordBookDetail(wordBookId, page = 1, pageSize = 20) {
    try {
      const response = await backendApi.get(`/wordbooks/${wordBookId}`, {
        params: { page, page_size: pageSize }
      })
      return response.data
    } catch (error) {
      console.error(`📚 獲取單字本詳情失敗 (ID: ${wordBookId}):`, error)
      throw error
    }
  }

  /**
   * 更新單字本信息
   * @param {number} wordBookId - 單字本 ID
   * @param {Object} updateData - 更新數據
   * @param {string} [updateData.name] - 新名稱
   * @param {string} [updateData.description] - 新描述
   * @returns {Promise} API 響應
   */
  async updateWordBook(wordBookId, updateData) {
    try {
      const response = await backendApi.put(`/wordbooks/${wordBookId}`, updateData)
      console.log(`📝 更新單字本成功 (ID: ${wordBookId})`)
      return response.data
    } catch (error) {
      console.error(`📝 更新單字本失敗 (ID: ${wordBookId}):`, error)
      throw error
    }
  }

  /**
   * 刪除單字本
   * @param {number} wordBookId - 單字本 ID
   * @returns {Promise} API 響應
   */
  async deleteWordBook(wordBookId) {
    try {
      const response = await backendApi.delete(`/wordbooks/${wordBookId}`)
      console.log(`🗑️ 刪除單字本成功 (ID: ${wordBookId})`)
      return response.data
    } catch (error) {
      console.error(`🗑️ 刪除單字本失敗 (ID: ${wordBookId}):`, error)
      throw error
    }
  }

  // 📖 單字管理操作

  /**
   * 添加單字到單字本
   * @param {number} wordBookId - 單字本 ID
   * @param {Object} wordData - 單字數據
   * @param {string} wordData.word - 單字
   * @param {string} wordData.translation - 翻譯
   * @param {string} [wordData.notes] - 筆記
   * @param {number} [wordData.mastery_level] - 掌握程度 (1-5)
   * @returns {Promise} API 響應
   */
  async addWordToBook(wordBookId, wordData) {
    try {
      const response = await backendApi.post(`/wordbooks/${wordBookId}/words`, {
        mastery_level: 1, // 預設掌握程度
        ...wordData
      })
      console.log(`📖 添加單字到單字本成功: ${wordData.word} -> 單字本 ${wordBookId}`)
      return response.data
    } catch (error) {
      console.error(`📖 添加單字到單字本失敗 (${wordData.word}):`, error)
      throw error
    }
  }

  /**
   * 從單字本移除單字
   * @param {number} wordBookId - 單字本 ID
   * @param {number} entryId - 條目 ID
   * @returns {Promise} API 響應
   */
  async removeWordFromBook(wordBookId, entryId) {
    try {
      const response = await backendApi.delete(`/wordbooks/${wordBookId}/words/${entryId}`)
      console.log(`🗑️ 從單字本移除單字成功 (條目 ID: ${entryId})`)
      return response.data
    } catch (error) {
      console.error(`🗑️ 從單字本移除單字失敗 (條目 ID: ${entryId}):`, error)
      throw error
    }
  }

  /**
   * 更新單字掌握程度
   * @param {number} wordBookId - 單字本 ID
   * @param {number} entryId - 條目 ID
   * @param {number} masteryLevel - 掌握程度 (1-5)
   * @returns {Promise} API 響應
   */
  async updateWordMastery(wordBookId, entryId, masteryLevel) {
    try {
      const response = await backendApi.put(
        `/wordbooks/${wordBookId}/words/${entryId}/mastery`,
        { mastery_level: masteryLevel }
      )
      console.log(`📊 更新掌握程度成功 (條目 ID: ${entryId}, 等級: ${masteryLevel})`)
      return response.data
    } catch (error) {
      console.error(`📊 更新掌握程度失敗 (條目 ID: ${entryId}):`, error)
      throw error
    }
  }

  // 🔧 輔助方法

  /**
   * 搜索用戶的單字本
   * @param {string} keyword - 搜索關鍵字
   * @returns {Promise} 搜索結果
   */
  async searchWordBooks(keyword) {
    try {
      const allBooks = await this.getWordBooks(1, 100) // 獲取所有單字本
      const filteredBooks = allBooks.wordbooks?.filter(book => 
        book.name.toLowerCase().includes(keyword.toLowerCase()) ||
        book.description?.toLowerCase().includes(keyword.toLowerCase())
      ) || []
      
      return {
        ...allBooks,
        wordbooks: filteredBooks,
        total_count: filteredBooks.length
      }
    } catch (error) {
      console.error(`🔍 搜索單字本失敗 (${keyword}):`, error)
      throw error
    }
  }

  /**
   * 檢查單字是否已在指定單字本中
   * @param {number} wordBookId - 單字本 ID
   * @param {string} word - 單字
   * @returns {Promise<boolean>} 是否已存在
   */
  async isWordInBook(wordBookId, word) {
    try {
      const bookDetail = await this.getWordBookDetail(wordBookId, 1, 1000)
      return bookDetail.words?.some(entry => entry.word === word) || false
    } catch (error) {
      console.error(`📖 檢查單字存在性失敗 (${word} in ${wordBookId}):`, error)
      return false
    }
  }

  /**
   * 批量添加單字到單字本
   * @param {number} wordBookId - 單字本 ID
   * @param {Object[]} wordsList - 單字列表
   * @returns {Promise} 批量添加結果
   */
  async batchAddWords(wordBookId, wordsList) {
    try {
      const results = []
      
      for (const wordData of wordsList) {
        try {
          const result = await this.addWordToBook(wordBookId, wordData)
          results.push({
            word: wordData.word,
            success: true,
            data: result
          })
        } catch (error) {
          results.push({
            word: wordData.word,
            success: false,
            error: error.response?.data?.detail || error.message
          })
        }
      }
      
      const successCount = results.filter(r => r.success).length
      console.log(`📚 批量添加完成: ${successCount}/${wordsList.length} 成功`)
      
      return {
        total: wordsList.length,
        success: successCount,
        failed: wordsList.length - successCount,
        results
      }
    } catch (error) {
      console.error('📚 批量添加單字失敗:', error)
      throw error
    }
  }

  /**
   * 獲取單字本統計信息
   * @param {number} wordBookId - 單字本 ID
   * @returns {Promise} 統計信息
   */
  async getWordBookStats(wordBookId) {
    try {
      const bookDetail = await this.getWordBookDetail(wordBookId, 1, 1000)
      const words = bookDetail.words || []
      
      // 計算掌握程度分布
      const masteryDistribution = {
        1: 0, 2: 0, 3: 0, 4: 0, 5: 0
      }
      
      words.forEach(word => {
        masteryDistribution[word.mastery_level] = 
          (masteryDistribution[word.mastery_level] || 0) + 1
      })
      
      return {
        totalWords: words.length,
        masteryDistribution,
        averageMastery: words.length > 0 
          ? (words.reduce((sum, word) => sum + word.mastery_level, 0) / words.length).toFixed(2)
          : 0,
        lastUpdated: bookDetail.updated_at
      }
    } catch (error) {
      console.error(`📊 獲取單字本統計失敗 (ID: ${wordBookId}):`, error)
      throw error
    }
  }

  /**
   * 複製單字本
   * @param {number} sourceWordBookId - 源單字本 ID
   * @param {string} newName - 新單字本名稱
   * @param {string} [newDescription] - 新單字本描述
   * @returns {Promise} 複製結果
   */
  async cloneWordBook(sourceWordBookId, newName, newDescription = '') {
    try {
      // 獲取原單字本詳情
      const sourceBook = await this.getWordBookDetail(sourceWordBookId, 1, 1000)
      
      // 創建新單字本
      const newBook = await this.createWordBook({
        name: newName,
        description: newDescription || `複製自: ${sourceBook.name}`
      })
      
      // 複製所有單字
      const words = sourceBook.words || []
      if (words.length > 0) {
        const wordsList = words.map(word => ({
          word: word.word,
          translation: word.translation,
          notes: word.notes,
          mastery_level: word.mastery_level
        }))
        
        await this.batchAddWords(newBook.id, wordsList)
      }
      
      console.log(`📚 單字本複製成功: ${sourceBook.name} -> ${newName}`)
      return newBook
    } catch (error) {
      console.error(`📚 複製單字本失敗 (ID: ${sourceWordBookId}):`, error)
      throw error
    }
  }
}

// 創建單例實例
const wordBookService = new WordBookService()

export default wordBookService
