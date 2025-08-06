// services/index.js
/**
 * 🌟 服務層統一入口文件
 * 統一管理所有 API 服務，提供健康檢查和初始化功能
 */

// 🔧 導入所有服務
import axiosInstance from './axiosInstance'
import authService from './authService'
import llmService from './llmService'
import ocrService from './ocrService'
import wordService from './wordService'
import wordHistoryService from './wordHistoryService'
import wordBookService from './wordBookService'

// 🎯 導出所有服務
export {
  axiosInstance,
  authService,
  llmService,
  ocrService,
  wordService,
  wordHistoryService,
  wordBookService
}
