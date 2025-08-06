// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Progress, 
  Typography, 
  Space,
  Button,
  Divider,
  Alert
} from 'antd'
import {
  BookOutlined,
  StarOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  FireOutlined,
  RiseOutlined
} from '@ant-design/icons'
import {
  RecentWordsList,
  CompactRecentWordsList,
  PopularWordsList,
  CompactPopularWordsList
} from '../components/word'
import { LoadingSpinner } from '../components/common'
import { colors } from '../config/theme'
import wordService from '../services/wordService'
import wordHistoryService from '../services/wordHistoryService'

const { Title, Text } = Typography

/**
 * 📊 學習概覽儀表板
 * 顯示用戶的學習進度、統計數據和快速操作
 */
const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [statsData, setStatsData] = useState({
    totalWords: 0,
    masteredWords: 0,
    favoriteWords: 0,
    studyStreak: 0,
    todayLearned: 0,
    weeklyGoal: 50,
    weeklyProgress: 0
  })
  const [recentWords, setRecentWords] = useState([])
  const [popularWords, setPopularWords] = useState([])

  // 載入儀表板數據
  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true)
      
      try {
        // 並行載入所有需要的數據
        const [
          learningStats,
          recentHistory,
          popularWordsData,
          favorites
        ] = await Promise.all([
          wordService.getLearningStats(),
          wordHistoryService.getRecentHistory(5),
          wordService.getPopularWords(10),
          wordHistoryService.getFavorites(1, 10)
        ])
        
        console.log('📊 儀表板數據載入:', { learningStats, recentHistory, popularWordsData, favorites })
        
        // 設置統計數據
        setStatsData({
          totalWords: learningStats.total_words || 0,
          masteredWords: learningStats.mastered_count || 0,
          favoriteWords: favorites.total_count || 0,
          studyStreak: learningStats.study_streak || 0,
          todayLearned: learningStats.today_count || 0,
          weeklyGoal: 50, // 可從用戶設置獲取
          weeklyProgress: learningStats.week_progress || 0
        })

        // 設置最近學習單字 (從歷史記錄轉換)
        const formattedRecentWords = recentHistory.records?.map(record => ({
          id: record.id,
          word: record.word,
          translation: record.translation,
          timestamp: record.queried_at,
          masteryLevel: record.mastery_level || 1,
          queryType: 'search' // 可根據實際情況調整
        })) || []
        setRecentWords(formattedRecentWords)

        // 設置熱門單字
        const formattedPopularWords = popularWordsData.map(word => ({
          id: word.id,
          word: word.word,
          translation: word.translation,
          popularity: word.query_count || 0,
          trend: 'up' // 可根據實際數據計算趨勢
        }))
        setPopularWords(formattedPopularWords)
        
      } catch (error) {
        console.error('載入儀表板數據失敗:', error)
        
        // 設置預設值
        setStatsData({
          totalWords: 0,
          masteredWords: 0,
          favoriteWords: 0,
          studyStreak: 0,
          todayLearned: 0,
          weeklyGoal: 50,
          weeklyProgress: 0
        })
        setRecentWords([])
        setPopularWords([])
      }
      
      setLoading(false)
    }

    loadDashboardData()
  }, [])

  // 計算掌握率
  const masteryRate = statsData.totalWords > 0 
    ? Math.round((statsData.masteredWords / statsData.totalWords) * 100)
    : 0

  // 計算每週進度百分比
  const weeklyProgressPercent = statsData.weeklyGoal > 0
    ? Math.round((statsData.weeklyProgress / statsData.weeklyGoal) * 100)
    : 0

  if (loading) {
    return <LoadingSpinner tip="正在加載學習概覽..." />
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2} style={{ margin: 0, color: colors.primary }}>
          📊 學習儀表板
        </Title>
        <Text type="secondary">
          歡迎回來！繼續您的英語學習之旅
        </Text>
      </div>

      {/* 今日學習提醒 */}
      {statsData.todayLearned < 5 && (
        <Alert
          message="今日學習提醒"
          description={`您今天已學習 ${statsData.todayLearned} 個單字，再學習 ${5 - statsData.todayLearned} 個就能完成今日目標！`}
          type="info"
          showIcon
          closable
          style={{ marginBottom: '24px' }}
          action={
            <Button size="small" type="primary">
              開始學習
            </Button>
          }
        />
      )}

      {/* 統計卡片區域 */}
      <div className="stats-section" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          {/* 總學習單字數 */}
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card>
              <Statistic
                title="總學習單字"
                value={statsData.totalWords}
                prefix={<BookOutlined style={{ color: colors.primary }} />}
                valueStyle={{ color: colors.primary }}
              />
            </Card>
          </Col>

          {/* 已掌握單字數 */}
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card>
              <Statistic
                title="已掌握單字"
                value={statsData.masteredWords}
                prefix={<TrophyOutlined style={{ color: colors.success }} />}
                valueStyle={{ color: colors.success }}
                suffix={
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    ({masteryRate}%)
                  </Text>
                }
              />
            </Card>
          </Col>

          {/* 收藏單字數 */}
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card>
              <Statistic
                title="收藏單字"
                value={statsData.favoriteWords}
                prefix={<StarOutlined style={{ color: colors.warning }} />}
                valueStyle={{ color: colors.warning }}
              />
            </Card>
          </Col>

          {/* 學習連續天數 */}
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card>
              <Statistic
                title="連續學習"
                value={statsData.studyStreak}
                prefix={<FireOutlined style={{ color: colors.error }} />}
                suffix="天"
                valueStyle={{ color: colors.error }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* 學習進度區域 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        {/* 掌握度進度 */}
        <Col xs={24} sm={12} md={12} lg={8}>
          <Card title="📈 掌握度進度" size="small">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="circle"
                percent={masteryRate}
                format={percent => `${percent}%`}
                strokeColor={{
                  '0%': colors.primary,
                  '100%': colors.success,
                }}
                size={120}
              />
              <div style={{ marginTop: '16px' }}>
                <Text type="secondary">
                  已掌握 {statsData.masteredWords} / {statsData.totalWords} 個單字
                </Text>
              </div>
            </div>
          </Card>
        </Col>

        {/* 每週目標進度 */}
        <Col xs={24} sm={12} md={12} lg={8}>
          <Card title="🎯 每週目標" size="small">
            <div style={{ padding: '20px 0' }}>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '24px', color: colors.primary }}>
                  {statsData.weeklyProgress}
                </Text>
                <Text type="secondary" style={{ marginLeft: '8px' }}>
                  / {statsData.weeklyGoal} 個單字
                </Text>
              </div>
              <Progress
                percent={weeklyProgressPercent}
                strokeColor={colors.primary}
                trailColor={colors.borderLight}
              />
              <div style={{ marginTop: '8px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  還需學習 {statsData.weeklyGoal - statsData.weeklyProgress} 個單字完成本週目標
                </Text>
              </div>
            </div>
          </Card>
        </Col>

        {/* 今日學習 */}
        <Col xs={24} sm={24} md={24} lg={8}>
          <Card title="📅 今日學習" size="small">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '32px', color: colors.success }}>
                  {statsData.todayLearned}
                </Text>
                <Text type="secondary" style={{ marginLeft: '8px' }}>
                  個單字
                </Text>
              </div>
              <Button 
                type="primary" 
                icon={<RiseOutlined />}
                size="large"
                style={{ width: '100%' }}
              >
                繼續學習
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 內容區域 */}
      <div className="content-section">
        <Row gutter={[16, 16]}>
          {/* 最近學習 */}
          <Col xs={24} sm={24} md={12} lg={12}>
            <CompactRecentWordsList
              words={recentWords}
              title="🕒 最近學習"
              maxItems={6}
              onWordClick={(word) => console.log('點擊單字:', word)}
              onWordAction={(action, word) => console.log('單字操作:', action, word)}
            />
          </Col>

          {/* 熱門單字 */}
          <Col xs={24} sm={24} md={12} lg={12}>
            <CompactPopularWordsList
              words={popularWords}
              title="🔥 熱門單字"
              maxItems={6}
              showRanking
              onWordClick={(word) => console.log('點擊熱門單字:', word)}
              onWordAction={(action, word) => console.log('熱門單字操作:', action, word)}
            />
          </Col>
        </Row>
      </div>

      {/* 快速操作區域 */}
      <Card 
        title="⚡ 快速操作" 
        size="small" 
        style={{ marginTop: '24px' }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button 
              block 
              size="large" 
              icon={<BookOutlined />}
              onClick={() => window.location.href = '/word-helper'}
            >
              單字查詢
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button 
              block 
              size="large" 
              icon={<StarOutlined />}
              onClick={() => window.location.href = '/wordbooks'}
            >
              我的單字本
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button 
              block 
              size="large" 
              icon={<ClockCircleOutlined />}
              onClick={() => window.location.href = '/history'}
            >
              學習歷史
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button 
              block 
              size="large" 
              icon={<TrophyOutlined />}
              onClick={() => window.location.href = '/statistics'}
            >
              學習統計
            </Button>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default Dashboard
