<template>
  <view class="container">
    <scroll-view class="form-container" scroll-y>
      <!-- 日期选择 -->
      <view class="form-section card">
        <text class="section-title">基本信息</text>
        <view class="form-row">
          <text class="form-label">日期</text>
          <picker mode="date" :value="formData.date" @change="onDateChange">
            <view class="picker-value">{{ formData.date || '请选择日期' }}</view>
          </picker>
        </view>

        <view class="form-row">
          <text class="form-label">产线</text>
          <picker :range="lines" range-key="name" :value="selectedLineIndex" @change="onLineChange">
            <view class="picker-value">{{ lines[selectedLineIndex]?.name || '请选择产线' }}</view>
          </picker>
        </view>

        <view class="form-row">
          <text class="form-label">班次</text>
          <picker :range="shifts" range-key="name" :value="selectedShiftIndex" @change="onShiftChange">
            <view class="picker-value">{{ shifts[selectedShiftIndex]?.name || '请选择班次' }}</view>
          </picker>
        </view>

        <view class="form-row">
          <text class="form-label">用餐餐数</text>
          <input class="form-input" v-model.number="formData.mealCount" type="number" placeholder="0" />
        </view>
      </view>

      <!-- 产品选择 -->
      <view class="form-section card">
        <text class="section-title">产品信息</text>
        <view class="form-row">
          <text class="form-label">产品</text>
          <picker :range="products" range-key="name" :value="selectedProductIndex" @change="onProductChange">
            <view class="picker-value">{{ products[selectedProductIndex]?.name || '请选择产品' }}</view>
          </picker>
        </view>
      </view>

      <!-- 生产数据录入 -->
      <view class="form-section card">
        <text class="section-title">生产数据</text>
        <view class="form-row">
          <text class="form-label">投入数量</text>
          <input class="form-input" v-model.number="formData.inputQuantity" type="number" placeholder="0" />
        </view>
        <view class="form-row">
          <text class="form-label">工费数量</text>
          <input class="form-input" v-model.number="formData.laborCostQuantity" type="number" placeholder="0" />
        </view>
        <view class="form-row">
          <text class="form-label">机费数量</text>
          <input class="form-input" v-model.number="formData.machineCostQuantity" type="number" placeholder="0" />
        </view>
        <view class="form-row">
          <text class="form-label">前序费数量</text>
          <input class="form-input" v-model.number="formData.previousCostQuantity" type="number" placeholder="0" />
        </view>
        <view class="form-row">
          <text class="form-label">调机费数量</text>
          <input class="form-input" v-model.number="formData.debuggingCostQuantity" type="number" placeholder="0" />
        </view>
        <view class="form-row">
          <text class="form-label">后发费数量</text>
          <input class="form-input" v-model.number="formData.subsequentCostQuantity" type="number" placeholder="0" />
        </view>
      </view>

      <!-- 计时设置 -->
      <view class="form-section card">
        <view class="form-row">
          <text class="form-label">是否计时</text>
          <switch :checked="formData.isHourly" @change="onHourlyChange" />
        </view>
        <view v-if="formData.isHourly" class="form-row">
          <text class="form-label">计时小时数</text>
          <input class="form-input" v-model.number="formData.hourlyHours" type="number" placeholder="0" />
        </view>
      </view>

      <!-- 预估工资 -->
      <view class="preview-card card-gradient">
        <text class="preview-title">预估工资</text>
        <text class="preview-amount">¥{{ estimatedWage.toFixed(2) }}</text>
      </view>

      <button class="save-btn" @click="saveRecord">保存记录</button>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed } from 'vue'
import { DailyRecord } from '../../types'
import { getAllProducts } from '../../services/product.service'
import { getAllLines, getAllShifts } from '../../services/lineShift.service'
import { saveRecord } from '../../services/dailyRecord.service'
import { getSalaryParams } from '../../services/salary.service'
import { calculateDailyWage } from '../../services/wageCalculator.service'

export default defineComponent({
  name: 'DataEntry',
  setup() {
    const products = ref<any[]>([])
    const lines = ref<any[]>([])
    const shifts = ref<any[]>([])
    
    const selectedLineIndex = ref(-1)
    const selectedShiftIndex = ref(-1)
    const selectedProductIndex = ref(-1)
    
    const formData = ref({
      date: new Date().toISOString().split('T')[0],
      productionLineId: '',
      shiftId: '',
      productId: '',
      hasSubsidy: false,
      hasMeal: false,
      mealCount: 0,
      inputQuantity: 0,
      laborCostQuantity: 0,
      machineCostQuantity: 0,
      previousCostQuantity: 0,
      debuggingCostQuantity: 0,
      subsequentCostQuantity: 0,
      wasteQuantities: {} as Record<string, number>,
      isHourly: false,
      hourlyHours: 0
    })

    const estimatedWage = ref(0)

    onMounted(async () => {
      await loadData()
    })

    async function loadData() {
      products.value = await getAllProducts()
      lines.value = await getAllLines()
      shifts.value = await getAllShifts()
      
      const params = await getSalaryParams()
      if (params && shifts.value.length > 0) {
        // 默认选择第一个班次，并根据班次设置补贴
        const defaultShift = shifts.value[0]
        formData.value.hasSubsidy = defaultShift.hasSubsidy
      }
    }

    function onDateChange(e: any) {
      formData.value.date = e.detail.value
    }

    function onLineChange(e: any) {
      selectedLineIndex.value = parseInt(e.detail.value)
      formData.value.productionLineId = lines.value[selectedLineIndex.value]?.id
    }

    function onShiftChange(e: any) {
      selectedShiftIndex.value = parseInt(e.detail.value)
      const shift = shifts.value[selectedShiftIndex.value]
      formData.value.shiftId = shift?.id
      formData.value.hasSubsidy = shift?.hasSubsidy || false
    }

    function onProductChange(e: any) {
      selectedProductIndex.value = parseInt(e.detail.value)
      formData.value.productId = products.value[selectedProductIndex.value]?.id
      calculateEstimatedWage()
    }

    function onHourlyChange(e: any) {
      formData.value.isHourly = e.detail.value
      calculateEstimatedWage()
    }

    function calculateEstimatedWage() {
      const product = products.value[selectedProductIndex.value]
      if (!product) {
        estimatedWage.value = 0
        return
      }

      // 简化计算，实际应该使用完整的工资计算逻辑
      const normalQuantity = formData.value.inputQuantity
      estimatedWage.value = normalQuantity * product.normalPrice
      
      if (formData.value.isHourly) {
        // 添加计时工资
      }
    }

    async function saveRecord() {
      if (!formData.value.productionLineId || !formData.value.shiftId || !formData.value.productId) {
        uni.showToast({ title: '请选择产线、班次和产品', icon: 'none' })
        return
      }

      // 计算合格数量等字段
      const wasteTotal = Object.values(formData.value.wasteQuantities).reduce((sum, qty) => sum + qty, 0)
      const qualifiedQuantity = formData.value.inputQuantity - 
        formData.value.laborCostQuantity - 
        formData.value.machineCostQuantity - 
        formData.value.previousCostQuantity - 
        formData.value.debuggingCostQuantity - 
        formData.value.subsequentCostQuantity - 
        wasteTotal

      const record: DailyRecord = {
        id: 'record_' + Date.now(),
        ...formData.value,
        qualifiedQuantity,
        normalQuantity: qualifiedQuantity,
        overproductionQuantity: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      await saveRecord(record)
      uni.showToast({ title: '保存成功', icon: 'success' })
      
      // 重置表单
      formData.value.inputQuantity = 0
      formData.value.laborCostQuantity = 0
      formData.value.machineCostQuantity = 0
      formData.value.previousCostQuantity = 0
      formData.value.debuggingCostQuantity = 0
      formData.value.subsequentCostQuantity = 0
    }

    return {
      products,
      lines,
      shifts,
      selectedLineIndex,
      selectedShiftIndex,
      selectedProductIndex,
      formData,
      estimatedWage,
      onDateChange,
      onLineChange,
      onShiftChange,
      onProductChange,
      onHourlyChange,
      saveRecord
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

.form-container {
  height: calc(100vh - 40px);
}

.form-section {
  margin-bottom: 16px;
  padding: 16px;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 16px;
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.form-label {
  font-size: 14px;
  color: #666666;
}

.form-input,
.picker-value {
  width: 200px;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 4px;
  font-size: 14px;
  text-align: right;
}

.preview-card {
  padding: 24px;
  border-radius: 12px;
  margin: 16px 0;
  text-align: center;
  background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
}

.preview-title {
  display: block;
  font-size: 14px;
  color: #666666;
  margin-bottom: 8px;
}

.preview-amount {
  display: block;
  font-size: 32px;
  font-weight: bold;
  color: #1976D2;
}

.save-btn {
  margin-top: 16px;
  padding: 16px;
  background-color: #2196F3;
  color: #FFFFFF;
  border-radius: 12px;
  border: none;
  font-size: 18px;
  font-weight: bold;
}
</style>
