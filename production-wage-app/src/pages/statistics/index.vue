<template>
  <view class="container">
    <!-- 汇总卡片 -->
    <view class="summary-card card-gradient">
      <view class="summary-grid">
        <view class="summary-item">
          <text class="summary-value">{{ stats.totalInput }}</text>
          <text class="summary-label">总投入</text>
        </view>
        <view class="summary-item">
          <text class="summary-value">{{ stats.totalQualified }}</text>
          <text class="summary-label">总合格</text>
        </view>
        <view class="summary-item">
          <text class="summary-value">{{ stats.totalOverproduction }}</text>
          <text class="summary-label">总超产</text>
        </view>
        <view class="summary-item">
          <text class="summary-value text-error">{{ stats.laborCostDeduction }}</text>
          <text class="summary-label">工费扣款</text>
        </view>
      </view>
    </view>

    <!-- 筛选区域 -->
    <view class="filter-section">
      <picker mode="date" :value="startDate" @change="onStartDateChange">
        <view class="filter-btn">{{ startDate }} 至 {{ endDate }}</view>
      </picker>
    </view>

    <!-- 统计表格 -->
    <view class="table-container card">
      <view class="table-header">
        <text class="table-title">生产明细</text>
      </view>
      
      <view class="table">
        <view class="table-row header">
          <text class="table-cell">日期</text>
          <text class="table-cell">产品</text>
          <text class="table-cell">投入</text>
          <text class="table-cell">合格</text>
          <text class="table-cell">超产</text>
        </view>
        
        <view v-for="record in records" :key="record.id" class="table-row">
          <text class="table-cell">{{ record.date }}</text>
          <text class="table-cell">{{ getProductName(record.productId) }}</text>
          <text class="table-cell">{{ record.inputQuantity }}</text>
          <text class="table-cell">{{ record.qualifiedQuantity }}</text>
          <text class="table-cell text-success">{{ record.overproductionQuantity }}</text>
        </view>
        
        <view v-if="records.length === 0" class="empty-tip">
          暂无数据
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { getAllRecords } from '../../services/dailyRecord.service'
import { getAllProducts } from '../../services/product.service'

export default defineComponent({
  name: 'Statistics',
  setup() {
    const records = ref<any[]>([])
    const products = ref<any[]>([])
    const startDate = ref('')
    const endDate = ref('')
    
    const stats = ref({
      totalInput: 0,
      totalQualified: 0,
      totalOverproduction: 0,
      laborCostDeduction: 0
    })

    onMounted(async () => {
      await loadData()
    })

    async function loadData() {
      records.value = await getAllRecords()
      products.value = await getAllProducts()
      
      // 设置日期范围
      if (records.value.length > 0) {
        const dates = records.value.map(r => r.date).sort()
        startDate.value = dates[0]
        endDate.value = dates[dates.length - 1]
        
        // 计算汇总数据
        stats.value.totalInput = records.value.reduce((sum, r) => sum + r.inputQuantity, 0)
        stats.value.totalQualified = records.value.reduce((sum, r) => sum + r.qualifiedQuantity, 0)
        stats.value.totalOverproduction = records.value.reduce((sum, r) => sum + r.overproductionQuantity, 0)
      } else {
        const today = new Date().toISOString().split('T')[0]
        startDate.value = today
        endDate.value = today
      }
    }

    function getProductName(productId: string): string {
      const product = products.value.find(p => p.id === productId)
      return product?.name || '未知产品'
    }

    function onStartDateChange(e: any) {
      startDate.value = e.detail.value
    }

    return {
      records,
      products,
      startDate,
      endDate,
      stats,
      getProductName,
      onStartDateChange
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

.summary-card {
  padding: 24px;
  border-radius: 16px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
}

.summary-grid {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 16px;
}

.summary-item {
  text-align: center;
}

.summary-value {
  display: block;
  font-size: 28px;
  font-weight: bold;
  color: #1976D2;
  margin-bottom: 4px;
}

.summary-label {
  display: block;
  font-size: 14px;
  color: #42A5F5;
}

.text-error {
  color: #F44336;
}

.text-success {
  color: #4CAF50;
}

.filter-section {
  margin-bottom: 16px;
}

.filter-btn {
  padding: 12px 20px;
  background-color: #FFFFFF;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  color: #2196F3;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.table-container {
  padding: 0;
  overflow: hidden;
}

.table-header {
  padding: 16px;
  border-bottom: 1px solid #E0E0E0;
}

.table-title {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.table {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #F5F5F5;
}

.table-row.header {
  background-color: #F5F5F5;
  font-weight: bold;
}

.table-cell {
  flex: 1;
  padding: 12px 8px;
  text-align: center;
  font-size: 14px;
  color: #666666;
}

.empty-tip {
  padding: 40px;
  text-align: center;
  color: #999999;
  font-size: 16px;
}
</style>
