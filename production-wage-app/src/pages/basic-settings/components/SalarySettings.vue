<template>
  <view class="salary-settings">
    <view class="modal-header">
      <text class="modal-title">薪资参数设置</text>
      <text class="modal-close" @click="$emit('close')">×</text>
    </view>

    <scroll-view class="modal-body" scroll-y>
      <view class="section">
        <text class="section-title">基础单价</text>
        <view class="form-row">
          <text class="form-label">计时单价 (元/小时)</text>
          <input class="form-input" v-model.number="formData.basePrice.hourlyRate" type="number" step="0.01" />
        </view>
        <view class="form-row">
          <text class="form-label">工费单价 (元/个)</text>
          <input class="form-input" v-model.number="formData.basePrice.laborRate" type="number" step="0.01" />
        </view>
      </view>

      <view class="section">
        <text class="section-title">固定奖惩</text>
        <view class="form-row">
          <text class="form-label">质量奖</text>
          <input class="form-input" v-model.number="formData.fixedReward.qualityAward" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">卫生奖</text>
          <input class="form-input" v-model.number="formData.fixedReward.hygieneAward" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">全勤奖</text>
          <input class="form-input" v-model.number="formData.fixedReward.attendanceAward" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">工龄奖</text>
          <input class="form-input" v-model.number="formData.fixedReward.seniorityAward" type="number" />
        </view>
      </view>

      <view class="section">
        <text class="section-title">补贴与扣费</text>
        <view class="form-row">
          <text class="form-label">夜班补贴</text>
          <input class="form-input" v-model.number="formData.subsidyAndDeduction.nightShiftSubsidy" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">用餐扣费 (每餐)</text>
          <input class="form-input" v-model.number="formData.subsidyAndDeduction.mealDeduction" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">社保扣费</text>
          <input class="form-input" v-model.number="formData.subsidyAndDeduction.socialSecurityDeduction" type="number" />
        </view>
      </view>
    </scroll-view>

    <view class="modal-footer">
      <button class="cancel-btn" @click="$emit('close')">取消</button>
      <button class="save-btn" @click="saveSettings">保存</button>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { getSalaryParams, saveSalaryParams } from '../../../services/salary.service'

export default defineComponent({
  name: 'SalarySettings',
  emits: ['close'],
  setup(props, { emit }) {
    const formData = ref({
      basePrice: { hourlyRate: 0, laborRate: 0 },
      fixedReward: { qualityAward: 0, hygieneAward: 0, attendanceAward: 0, seniorityAward: 0 },
      subsidyAndDeduction: { nightShiftSubsidy: 0, mealDeduction: 0, socialSecurityDeduction: 0 },
      customRewards: []
    })

    onMounted(async () => {
      const params = await getSalaryParams()
      if (params) {
        formData.value = { ...params }
      }
    })

    async function saveSettings() {
      await saveSalaryParams(formData.value)
      uni.showToast({ title: '保存成功', icon: 'success' })
      emit('close')
    }

    return {
      formData,
      saveSettings
    }
  }
})
</script>

<style lang="scss" scoped>
.salary-settings {
  padding: 20px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #E0E0E0;
}

.modal-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
}

.modal-close {
  font-size: 28px;
  color: #999999;
}

.modal-body {
  max-height: 60vh;
  padding: 8px 0;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 12px;
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.form-label {
  font-size: 14px;
  color: #666666;
}

.form-input {
  width: 150px;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 4px;
  font-size: 14px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #E0E0E0;
}

.cancel-btn,
.save-btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  border: none;
}

.cancel-btn {
  background-color: #F5F5F5;
  color: #666666;
}

.save-btn {
  background-color: #2196F3;
  color: #FFFFFF;
}
</style>
