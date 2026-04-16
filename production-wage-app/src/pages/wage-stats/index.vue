<template>
  <view class="container">
    <!-- 工资汇总卡片 -->
    <view class="wage-summary-card card-gradient">
      <text class="wage-title">本月工资总额</text>
      <text class="wage-amount">¥{{ totalWage.toFixed(2) }}</text>
      <text class="wage-subtitle">含{{ records.length }}条记录</text>
    </view>

    <!-- 工资明细列表 -->
    <view class="wage-list">
      <view class="list-header">
        <text class="list-title">工资明细</text>
      </view>

      <view v-for="record in records" :key="record.id" class="wage-item card" @click="showDetail(record)">
        <view class="wage-item-header">
          <text class="wage-date">{{ record.date }}</text>
          <text class="wage-amount-small">¥{{ recordWage(record).toFixed(2) }}</text>
        </view>
        
        <view class="wage-item-body">
          <view class="wage-detail-row">
            <text class="detail-label">正产工资:</text>
            <text class="detail-value">¥{{ (record.normalQuantity * getProductPrice(record.productId)).toFixed(2) }}</text>
          </view>
          <view class="wage-detail-row">
            <text class="detail-label">超产工资:</text>
            <text class="detail-value">¥{{ (record.overproductionQuantity * getProductPrice(record.productId) * 2).toFixed(2) }}</text>
          </view>
          <view v-if="record.isHourly" class="wage-detail-row">
            <text class="detail-label">计时工资:</text>
            <text class="detail-value">¥{{ (record.hourlyHours * 20).toFixed(2) }}</text>
          </view>
        </view>
      </view>

      <view v-if="records.length === 0" class="empty-tip">
        暂无工资记录
      </view>
    </view>

    <!-- 工资详情弹窗 -->
    <view v-if="selectedRecord" class="modal-overlay" @click="selectedRecord = null">
      <view class="modal-content" @click.stop>
        <view class modal-header>
          <text class="modal-title">工资详情</text>
          <text class="modal-close" @click="selectedRecord = null">×</text>
        </view>
        
        <scroll-view class="modal-body" scroll-y>
          <view class="detail-section">
            <text class="detail-section-title">收入明细</text>
            <view class="detail-row">
              <text class="detail-text">正产数量: {{ selectedRecord.normalQuantity }}</text>
              <text class="detail-amount">+¥{{ (selectedRecord.normalQuantity * getProductPrice(selectedRecord.productId)).toFixed(2) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-text">超产数量: {{ selectedRecord.overproductionQuantity }}</text>
              <text class="detail-amount">+¥{{ (selectedRecord.overproductionQuantity * getProductPrice(selectedRecord.productId) * 2).toFixed(2) }}</text>
            </view>
            <view v-if="selectedRecord.isHourly" class="detail-row">
              <text class="detail-text">计时: {{ selectedRecord.hourlyHours }}小时</text>
              <text class="detail-amount">+¥{{ (selectedRecord.hourlyHours * 20).toFixed(2) }}</text>
            </view>
          </view>

          <view class="detail-section">
            <text class="detail-section-title">扣款明细</text>
            <view class="detail-row">
              <text class="detail-text">工费数量: {{ selectedRecord.laborCostQuantity }}</text>
              <text class="detail-amount negative">应扣</text>
            </view>
            <view class="detail-row">
              <text class="detail-text">机费数量: {{ selectedRecord.machineCostQuantity }}</text>
              <text class="detail-amount negative">应扣</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed } from 'vue'
import { getAllRecords } from '../../services/dailyRecord.service'
import { getAllProducts } from '../../services/product.service'
import { getSalaryParams } from '../../services/salary.service'

export default defineComponent({
  name: 'WageStats',
  setup() {
    const records = ref<any[]>([])
    const products = ref<any[]>([])
    const salaryParams = ref<any>(null)
    const selectedRecord = ref<any>(null)
    const totalWage = ref(0)

    onMounted(async () => {
      await loadData()
    })

    async function loadData() {
      records.value = await getAllRecords()
      products.value = await getAllProducts()
      salaryParams.value = await getSalaryParams()

      // 计算总工资
      totalWage.value = records.value.reduce((sum, record) => {
        return sum + recordWage(record)
      }, 0)
    }

    function getProductPrice(productId: string): number {
      const product = products.value.find(p => p.id === productId)
      return product?.normalPrice || 0
    }

    function getProductName(productId: string): string {
      const product = products.value.find(p => p.id === productId)
      return product?.name || '未知产品'
    }

    function recordWage(record: any): number {
      const price = getProductPrice(record.productId)
      let wage = record.normalQuantity * price + record.overproductionQuantity * price * 2
      
      if (record.isHourly) {
        wage += record.hourlyHours * (salaryParams.value?.basePrice.hourlyRate || 20)
      }
      
      return wage
    }

    function showDetail(record: any) {
      selectedRecord.value = record
    }

    return {
      records,
      products,
      selectedRecord,
      totalWage,
      getProductPrice,
      getProductName,
      recordWage,
      showDetail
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

.wage-summary-card {
  padding: 30px;
  border-radius: 16px;
  margin-bottom: 16px;
  text-align: center;
  background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
}

.wage-title {
  display: block;
  font-size: 16px;
  color: #666666;
  margin-bottom: 8px;
}

.wage-amount {
  display: block;
  font-size: 48px;
  font-weight: bold;
  color: #1976D2;
  margin-bottom: 8px;
}

.wage-subtitle {
  display: block;
  font-size: 14px;
  color: #42A5F5;
}

.list-header {
  margin-bottom: 12px;
}

.list-title {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.wage-item {
  padding: 16px;
  margin-bottom: 12px;
}

.wage-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.wage-date {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.wage-amount-small {
  font-size: 20px;
  font-weight: bold;
  color: #2196F3;
}

.wage-item-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #F5F5F5;
}

.wage-detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.detail-label {
  color: #666666;
}

.detail-value {
  color: #333333;
  font-weight: bold;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-height: 80vh;
  background-color: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #E0E0E0;
}

.modal-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.modal-close {
  font-size: 28px;
  color: #999999;
}

.modal-body {
  max-height: 60vh;
  padding: 20px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #F5F5F5;
}

.detail-text {
  font-size: 14px;
  color: #666666;
}

.detail-amount {
  font-size: 14px;
  color: #4CAF50;
  font-weight: bold;
}

.detail-amount.negative {
  color: #F44336;
}

.empty-tip {
  padding: 40px;
  text-align: center;
  color: #999999;
  font-size: 16px;
}
</style>
