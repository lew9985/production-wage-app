<template>
  <view class="container">
    <!-- 欢迎卡片 -->
    <view class="welcome-card card-gradient">
      <text class="welcome-title">欢迎使用</text>
      <text class="welcome-subtitle">生产统计 + 工资计算</text>
    </view>

    <!-- 功能入口 -->
    <view class="function-grid">
      <view class="function-item card" @click="navigateTo('/pages/data-entry/index')">
        <view class="function-icon">📝</view>
        <text class="function-name">数据录入</text>
        <text class="function-desc">录入每日生产数据</text>
      </view>

      <view class="function-item card" @click="navigateTo('/pages/statistics/index')">
        <view class="function-icon">📊</view>
        <text class="function-name">生产统计</text>
        <text class="function-desc">查看产量统计分析</text>
      </view>

      <view class="function-item card" @click="navigateTo('/pages/wage-stats/index')">
        <view class="function-icon">💰</view>
        <text class="function-name">工资统计</text>
        <text class="function-desc">工资核算与明细</text>
      </view>

      <view class="function-item card" @click="navigateTo('/pages/basic-settings/index')">
        <view class="function-icon">⚙️</view>
        <text class="function-name">基础设置</text>
        <text class="function-desc">配置产品和参数</text>
      </view>
    </view>

    <!-- 今日数据概览 -->
    <view class="today-summary card">
      <view class="section-header">
        <text class="section-title">今日概览</text>
        <text class="section-date">{{ today }}</text>
      </view>
      
      <view class="summary-stats">
        <view class="stat-item">
          <text class="stat-value">{{ todayRecords }}</text>
          <text class="stat-label">记录数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayInput }}</text>
          <text class="stat-label">总投入</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayQualified }}</text>
          <text class="stat-label">合格数</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { getAllRecords } from '../../services/dailyRecord.service'

export default defineComponent({
  name: 'Index',
  setup() {
    const today = ref('')
    const todayRecords = ref(0)
    const todayInput = ref(0)
    const todayQualified = ref(0)

    onMounted(async () => {
      // 设置今日日期
      const date = new Date()
      today.value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      
      // 加载今日数据
      await loadTodayData()
    })

    async function loadTodayData() {
      try {
        const allRecords = await getAllRecords()
        const todayStr = today.value
        
        const todayData = allRecords.filter(r => r.date === todayStr)
        todayRecords.value = todayData.length
        todayInput.value = todayData.reduce((sum, r) => sum + r.inputQuantity, 0)
        todayQualified.value = todayData.reduce((sum, r) => sum + r.qualifiedQuantity, 0)
      } catch (error) {
        console.error('加载今日数据失败:', error)
      }
    }

    function navigateTo(url: string) {
      uni.navigateTo({ url })
    }

    return {
      today,
      todayRecords,
      todayInput,
      todayQualified,
      navigateTo
    }
  }
})
</script>

<style lang="scss" scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F5F5F5;
}

.welcome-card {
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 24px;
  text-align: center;
  background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
}

.welcome-title {
  display: block;
  font-size: 28px;
  font-weight: bold;
  color: #1976D2;
  margin-bottom: 8px;
}

.welcome-subtitle {
  display: block;
  font-size: 16px;
  color: #42A5F5;
}

.function-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}

.function-item {
  flex: 0 0 calc(50% - 8px);
  padding: 24px 16px;
  text-align: center;
  background-color: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.function-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.function-name {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 4px;
}

.function-desc {
  display: block;
  font-size: 12px;
  color: #999999;
}

.today-summary {
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.section-date {
  font-size: 14px;
  color: #999999;
}

.summary-stats {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: bold;
  color: #2196F3;
  margin-bottom: 4px;
}

.stat-label {
  display: block;
  font-size: 14px;
  color: #666666;
}
</style>
