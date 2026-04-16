<template>
  <view class="container">
    <!-- 设置分类列表 -->
    <view class="settings-list">
      <view class="setting-category card" @click="activeTab = 'product'">
        <view class="category-header">
          <text class="category-icon">📦</text>
          <text class="category-title">产品信息设置</text>
        </view>
        <view class="category-desc">管理产品、单价、料废、超产规则</view>
      </view>

      <view class="setting-category card" @click="activeTab = 'salary'">
        <view class="category-header">
          <text class="category-icon">💵</text>
          <text class="category-title">薪资参数设置</text>
        </view>
        <view class="category-desc">设置单价、奖惩、补贴、扣费</view>
      </view>

      <view class="setting-category card" @click="activeTab = 'line'">
        <view class="category-header">
          <text class="category-icon">🏭</text>
          <text class="category-title">产线与班次设置</text>
        </view>
        <view class="category-desc">管理产线、班次、补贴关联</view>
      </view>
    </view>

    <!-- 产品信息设置弹窗 -->
    <view v-if="showProductSettings" class="modal-overlay" @click="showProductSettings = false">
      <view class="modal-content" @click.stop>
        <ProductSettings @close="showProductSettings = false" />
      </view>
    </view>

    <!-- 薪资参数设置弹窗 -->
    <view v-if="showSalarySettings" class="modal-overlay" @click="showSalarySettings = false">
      <view class="modal-content" @click.stop>
        <SalarySettings @close="showSalarySettings = false" />
      </view>
    </view>

    <!-- 产线班次设置弹窗 -->
    <view v-if="showLineSettings" class="modal-overlay" @click="showLineSettings = false">
      <view class="modal-content" @click.stop>
        <LineShiftSettings @close="showLineSettings = false" />
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue'
import ProductSettings from './components/ProductSettings.vue'
import SalarySettings from './components/SalarySettings.vue'
import LineShiftSettings from './components/LineShiftSettings.vue'

export default defineComponent({
  name: 'BasicSettings',
  components: {
    ProductSettings,
    SalarySettings,
    LineShiftSettings
  },
  setup() {
    const activeTab = ref('')
    const showProductSettings = ref(false)
    const showSalarySettings = ref(false)
    const showLineSettings = ref(false)

    const activeTab = ref('')
    const showProductSettings = ref(false)
    const showSalarySettings = ref(false)
    const showLineSettings = ref(false)

    // 使用 watch 监听 activeTab 变化来显示对应的弹窗
    // 简单处理：点击直接显示弹窗

    const navigateToProduct = () => {
      showProductSettings.value = true
    }

    const navigateToSalary = () => {
      showSalarySettings.value = true
    }

    const navigateToLine = () => {
      showLineSettings.value = true
    }

    return {
      showProductSettings,
      showSalarySettings,
      showLineSettings,
      navigateToProduct,
      navigateToSalary,
      navigateToLine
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

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setting-category {
  padding: 24px;
}

.category-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.category-icon {
  font-size: 32px;
  margin-right: 16px;
}

.category-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.category-desc {
  font-size: 14px;
  color: #666666;
  margin-left: 48px;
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
</style>
