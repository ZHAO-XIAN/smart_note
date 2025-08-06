// src/pages/Statistics.jsx
import React, { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Typography,
  Space,
  Progress,
  Statistic,
  Empty,
  message
} from 'antd'
import {
  TrophyOutlined,
  FireOutlined,
  BookOutlined,
  StarOutlined
} from '@ant-design/icons'
import wordService from '../services/wordService'
import wordHistoryService from '../services/wordHistoryService'

const { Title, Text } = Typography

/**
 * 📈 學習統計頁面
 * 顯示用戶的學習統計數據
 */
const Statistics = () => {
  const [loading, setLoading] = useState(true)
  
  // 統計數據
  const [overviewStats, setOverviewStats] = useState({})

  // 簡化的數據加載
  useEffect(() => {
    const loadStatistics = async () => {
      setLoading(true)
      
      try {
        // 並行獲取學習統計和歷史統計
        const [learningStats, historyStats] = await Promise.all([
          wordService.getLearningStats(),
          wordHistoryService.getHistoryStats()
        ])
        
        console.log('📊 學習統計:', learningStats)
        console.log('📖 歷史統計:', historyStats)
        
        // 設置真實統計數據
        setOverviewStats({
          totalWords: learningStats.total_words || 0,
          masteredWords: learningStats.mastered_count || 0,
          studyStreak: historyStats.study_streak || 0,
          averageAccuracy: learningStats.average_accuracy || 0,
          weeklyGoal: 50, // 可以從用戶設置獲取
          weeklyProgress: learningStats.week_progress || 0,
          totalStudyTime: historyStats.total_study_time || 0,
          averageSessionTime: historyStats.average_session_time || 0
        })
        
      } catch (error) {
        console.error('載入統計數據失敗:', error)
        message.error('載入統計數據失敗')
        
        // 設置預設值
        setOverviewStats({
          totalWords: 0,
          masteredWords: 0,
          studyStreak: 0,
          averageAccuracy: 0,
          weeklyGoal: 50,
          weeklyProgress: 0,
          totalStudyTime: 0,
          averageSessionTime: 0
        })
      }

      setLoading(false)
    }

    loadStatistics()
  }, [])

  // 計算掌握率
  const masteryRate = overviewStats.totalWords > 0 
    ? Math.round((overviewStats.masteredWords / overviewStats.totalWords) * 100)
    : 0

  // 計算每週進度百分比
  const weeklyProgressPercent = overviewStats.weeklyGoal > 0
    ? Math.round((overviewStats.weeklyProgress / overviewStats.weeklyGoal) * 100)
    : 0

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh' 
      }}>
        <Space direction="vertical" align="center">
          <div>加載中...</div>
        </Space>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 頁面標題 */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px' 
      }}>
        <div>
          <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
            📈 學習統計
          </Title>
          <Text type="secondary">
            暫未開始學習，查詢單字後即可查看統計數據
          </Text>
        </div>
      </div>

      {/* 概覽統計卡片 */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="總學習單字"
              value={overviewStats.totalWords}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="已掌握單字"
              value={overviewStats.masteredWords}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="學習連續天數"
              value={overviewStats.studyStreak}
              prefix={<FireOutlined />}
              suffix="天"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="平均準確率"
              value={overviewStats.averageAccuracy}
              prefix={<StarOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>

      {/* 學習進度和目標 */}
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card title="📊 掌握度分布" style={{ height: '300px' }}>
            <Empty description="開始學習後即可查看掌握度分布" />
          </Card>
        </Col>
        
        <Col xs={24} md={12}>
          <Card title="🎯 每週學習目標" style={{ height: '300px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>本週目標：{overviewStats.weeklyGoal} 個單字</Text>
              </div>
              <div>
                <Text>已完成：{overviewStats.weeklyProgress} 個</Text>
              </div>
              <Progress 
                percent={weeklyProgressPercent} 
                status={weeklyProgressPercent >= 100 ? 'success' : 'active'}
              />
              <div>
                <Text type="secondary">
                  {weeklyProgressPercent >= 100 
                    ? '🎉 本週目標已完成！' 
                    : `還需學習 ${overviewStats.weeklyGoal - overviewStats.weeklyProgress} 個單字`
                  }
                </Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Statistics
