// src/contexts/UserStatsContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { wordService, wordHistoryService } from '../services'

// 用戶統計狀態的初始值
const initialState = {
  // 學習統計
  learningStats: {
    totalWords: 0,
    masteredWords: 0,
    studyingWords: 0,
    newWords: 0,
    todayLearned: 0,
    weeklyLearned: 0,
    monthlyLearned: 0,
    currentStreak: 0,
    longestStreak: 0
  },
  
  // 進度數據
  progressData: [],
  weeklyProgress: [],
  monthlyProgress: [],
  
  // 單字掌握度分布
  masteryDistribution: {
    beginner: 0,
    intermediate: 0,
    advanced: 0,
    mastered: 0
  },
  
  // 學習時間統計
  studyTimeStats: {
    totalMinutes: 0,
    averageSession: 0,
    todayMinutes: 0,
    weeklyMinutes: 0
  },
  
  // 最活躍時間
  activityHeatmap: [],
  
  // 錯誤狀態
  loading: false,
  error: null,
  lastUpdated: null
}

// 用戶統計動作類型
const UserStatsActions = {
  SET_LEARNING_STATS: 'SET_LEARNING_STATS',
  SET_PROGRESS_DATA: 'SET_PROGRESS_DATA',
  SET_WEEKLY_PROGRESS: 'SET_WEEKLY_PROGRESS',
  SET_MONTHLY_PROGRESS: 'SET_MONTHLY_PROGRESS',
  SET_MASTERY_DISTRIBUTION: 'SET_MASTERY_DISTRIBUTION',
  SET_STUDY_TIME_STATS: 'SET_STUDY_TIME_STATS',
  SET_ACTIVITY_HEATMAP: 'SET_ACTIVITY_HEATMAP',
  UPDATE_TODAY_LEARNED: 'UPDATE_TODAY_LEARNED',
  UPDATE_STREAK: 'UPDATE_STREAK',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LAST_UPDATED: 'SET_LAST_UPDATED'
}

// 用戶統計 reducer
const userStatsReducer = (state, action) => {
  switch (action.type) {
    case UserStatsActions.SET_LEARNING_STATS:
      return {
        ...state,
        learningStats: { ...state.learningStats, ...action.payload }
      }
      
    case UserStatsActions.SET_PROGRESS_DATA:
      return {
        ...state,
        progressData: action.payload
      }
      
    case UserStatsActions.SET_WEEKLY_PROGRESS:
      return {
        ...state,
        weeklyProgress: action.payload
      }
      
    case UserStatsActions.SET_MONTHLY_PROGRESS:
      return {
        ...state,
        monthlyProgress: action.payload
      }
      
    case UserStatsActions.SET_MASTERY_DISTRIBUTION:
      return {
        ...state,
        masteryDistribution: action.payload
      }
      
    case UserStatsActions.SET_STUDY_TIME_STATS:
      return {
        ...state,
        studyTimeStats: { ...state.studyTimeStats, ...action.payload }
      }
      
    case UserStatsActions.SET_ACTIVITY_HEATMAP:
      return {
        ...state,
        activityHeatmap: action.payload
      }
      
    case UserStatsActions.UPDATE_TODAY_LEARNED:
      return {
        ...state,
        learningStats: {
          ...state.learningStats,
          todayLearned: state.learningStats.todayLearned + action.payload
        }
      }
      
    case UserStatsActions.UPDATE_STREAK:
      return {
        ...state,
        learningStats: {
          ...state.learningStats,
          currentStreak: action.payload.current,
          longestStreak: Math.max(state.learningStats.longestStreak, action.payload.current)
        }
      }
      
    case UserStatsActions.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      }
      
    case UserStatsActions.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      }
      
    case UserStatsActions.CLEAR_ERROR:
      return {
        ...state,
        error: null
      }
      
    case UserStatsActions.SET_LAST_UPDATED:
      return {
        ...state,
        lastUpdated: action.payload
      }
      
    default:
      return state
  }
}

// UserStats Context
const UserStatsContext = createContext()

// UserStats Provider 組件
export const UserStatsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(userStatsReducer, initialState)

  // 初始化統計數據
  const initializeStats = async () => {
    dispatch({ type: UserStatsActions.SET_LOADING, payload: true })
    
    try {
      await Promise.all([
        loadLearningStats(),
        loadProgressData(),
        loadMasteryDistribution(),
        loadStudyTimeStats(),
        loadActivityHeatmap()
      ])
      
      dispatch({ type: UserStatsActions.SET_LAST_UPDATED, payload: new Date().toISOString() })
    } catch (error) {
      dispatch({ type: UserStatsActions.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: UserStatsActions.SET_LOADING, payload: false })
    }
  }

  // 加載學習統計
  const loadLearningStats = async () => {
    try {
      // 在實際項目中，這會調用 API
      // const stats = await wordService.getLearningStats()
      
      // 模擬數據
      const mockStats = {
        totalWords: 248,
        masteredWords: 156,
        studyingWords: 67,
        newWords: 25,
        todayLearned: 12,
        weeklyLearned: 45,
        monthlyLearned: 189,
        currentStreak: 7,
        longestStreak: 15
      }
      
      dispatch({ type: UserStatsActions.SET_LEARNING_STATS, payload: mockStats })
    } catch (error) {
      console.error('Failed to load learning stats:', error)
    }
  }

  // 加載進度數據
  const loadProgressData = async () => {
    try {
      // 模擬最近30天的學習進度
      const mockProgressData = Array.from({ length: 30 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - (29 - i))
        return {
          date: date.toISOString().split('T')[0],
          wordsLearned: Math.floor(Math.random() * 20) + 1,
          studyTime: Math.floor(Math.random() * 60) + 10,
          accuracy: Math.floor(Math.random() * 30) + 70
        }
      })
      
      dispatch({ type: UserStatsActions.SET_PROGRESS_DATA, payload: mockProgressData })
      
      // 生成週進度和月進度
      const weeklyProgress = generateWeeklyProgress(mockProgressData)
      const monthlyProgress = generateMonthlyProgress(mockProgressData)
      
      dispatch({ type: UserStatsActions.SET_WEEKLY_PROGRESS, payload: weeklyProgress })
      dispatch({ type: UserStatsActions.SET_MONTHLY_PROGRESS, payload: monthlyProgress })
    } catch (error) {
      console.error('Failed to load progress data:', error)
    }
  }

  // 加載掌握度分布
  const loadMasteryDistribution = async () => {
    try {
      const mockDistribution = {
        beginner: 25,
        intermediate: 67,
        advanced: 89,
        mastered: 67
      }
      
      dispatch({ type: UserStatsActions.SET_MASTERY_DISTRIBUTION, payload: mockDistribution })
    } catch (error) {
      console.error('Failed to load mastery distribution:', error)
    }
  }

  // 加載學習時間統計
  const loadStudyTimeStats = async () => {
    try {
      const mockTimeStats = {
        totalMinutes: 2847,
        averageSession: 23,
        todayMinutes: 45,
        weeklyMinutes: 287
      }
      
      dispatch({ type: UserStatsActions.SET_STUDY_TIME_STATS, payload: mockTimeStats })
    } catch (error) {
      console.error('Failed to load study time stats:', error)
    }
  }

  // 加載活動熱力圖
  const loadActivityHeatmap = async () => {
    try {
      // 生成一年的活動數據
      const mockHeatmap = []
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 365)
      
      for (let i = 0; i < 365; i++) {
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)
        
        mockHeatmap.push({
          date: date.toISOString().split('T')[0],
          count: Math.random() > 0.3 ? Math.floor(Math.random() * 10) : 0,
          level: Math.floor(Math.random() * 4) + 1
        })
      }
      
      dispatch({ type: UserStatsActions.SET_ACTIVITY_HEATMAP, payload: mockHeatmap })
    } catch (error) {
      console.error('Failed to load activity heatmap:', error)
    }
  }

  // 更新今日學習數量
  const updateTodayLearned = (count) => {
    dispatch({ type: UserStatsActions.UPDATE_TODAY_LEARNED, payload: count })
  }

  // 更新學習連續天數
  const updateStreak = (currentStreak) => {
    dispatch({ 
      type: UserStatsActions.UPDATE_STREAK, 
      payload: { current: currentStreak } 
    })
  }

  // 記錄學習活動
  const recordLearningActivity = async (wordsLearned, studyTimeMinutes) => {
    try {
      // 在實際項目中，這會調用 API 記錄學習活動
      updateTodayLearned(wordsLearned)
      
      // 更新學習時間
      const updatedTimeStats = {
        todayMinutes: state.studyTimeStats.todayMinutes + studyTimeMinutes
      }
      dispatch({ type: UserStatsActions.SET_STUDY_TIME_STATS, payload: updatedTimeStats })
      
      return true
    } catch (error) {
      dispatch({ type: UserStatsActions.SET_ERROR, payload: error.message })
      return false
    }
  }

  // 獲取學習見解
  const getLearningInsights = () => {
    const { learningStats, progressData, masteryDistribution } = state
    const insights = []
    
    // 分析學習進度
    if (learningStats.currentStreak >= 7) {
      insights.push({
        type: 'success',
        title: '學習連續性很好！',
        message: `您已經連續學習 ${learningStats.currentStreak} 天，保持這個好習慣！`
      })
    }
    
    // 分析掌握度分布
    const totalWords = Object.values(masteryDistribution).reduce((sum, count) => sum + count, 0)
    const masteredPercentage = Math.round((masteryDistribution.mastered / totalWords) * 100)
    
    if (masteredPercentage >= 70) {
      insights.push({
        type: 'success',
        title: '掌握度優秀！',
        message: `您已經掌握了 ${masteredPercentage}% 的單字，非常棒！`
      })
    } else if (masteredPercentage < 30) {
      insights.push({
        type: 'warning',
        title: '建議多複習',
        message: '增加複習頻率可以提高單字掌握度。'
      })
    }
    
    // 分析最近學習趨勢
    if (progressData.length >= 7) {
      const recentWeek = progressData.slice(-7)
      const averageDaily = recentWeek.reduce((sum, day) => sum + day.wordsLearned, 0) / 7
      
      if (averageDaily >= 10) {
        insights.push({
          type: 'info',
          title: '學習進度穩定',
          message: `最近一週平均每天學習 ${Math.round(averageDaily)} 個單字。`
        })
      }
    }
    
    return insights
  }

  // 清除錯誤
  const clearError = () => {
    dispatch({ type: UserStatsActions.CLEAR_ERROR })
  }

  // Context 值
  const contextValue = {
    // 狀態
    ...state,
    
    // 操作函數
    initializeStats,
    updateTodayLearned,
    updateStreak,
    recordLearningActivity,
    getLearningInsights,
    clearError,
    
    // 重新加載函數
    loadLearningStats,
    loadProgressData,
    loadMasteryDistribution,
    loadStudyTimeStats,
    loadActivityHeatmap
  }

  return (
    <UserStatsContext.Provider value={contextValue}>
      {children}
    </UserStatsContext.Provider>
  )
}

// useUserStats Hook
export const useUserStats = () => {
  const context = useContext(UserStatsContext)
  if (!context) {
    throw new Error('useUserStats must be used within a UserStatsProvider')
  }
  return context
}

// 輔助函數：生成週進度
const generateWeeklyProgress = (dailyData) => {
  const weeks = []
  const weeksCount = Math.ceil(dailyData.length / 7)
  
  for (let i = 0; i < weeksCount; i++) {
    const weekData = dailyData.slice(i * 7, (i + 1) * 7)
    const weekStats = {
      week: i + 1,
      totalWords: weekData.reduce((sum, day) => sum + day.wordsLearned, 0),
      totalTime: weekData.reduce((sum, day) => sum + day.studyTime, 0),
      avgAccuracy: Math.round(weekData.reduce((sum, day) => sum + day.accuracy, 0) / weekData.length),
      activeDays: weekData.filter(day => day.wordsLearned > 0).length
    }
    weeks.push(weekStats)
  }
  
  return weeks
}

// 輔助函數：生成月進度
const generateMonthlyProgress = (dailyData) => {
  // 簡化處理，將30天數據作為一個月
  return [{
    month: new Date().getMonth() + 1,
    totalWords: dailyData.reduce((sum, day) => sum + day.wordsLearned, 0),
    totalTime: dailyData.reduce((sum, day) => sum + day.studyTime, 0),
    avgAccuracy: Math.round(dailyData.reduce((sum, day) => sum + day.accuracy, 0) / dailyData.length),
    activeDays: dailyData.filter(day => day.wordsLearned > 0).length
  }]
}

export default UserStatsContext
