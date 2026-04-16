<template>
  <view class="app">
    <slot />
  </view>
</template>

<script lang="ts">
import { createSSRApp } from 'vue'

export default {
  App,
  options: {
    addGlobalClass: true
  },
  onLaunch() {
    console.log('App Launch')
  },
  onShow() {
    console.log('App Show')
  },
  onHide() {
    console.log('App Hide')
  }
}
</script>

<style lang="scss">
page {
  background-color: #F5F5F5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app {
  min-height: 100vh;
}

// 通用工具类
.text-primary { color: #333333; }
.text-secondary { color: #666666; }
.text-hint { color: #999999; }
.text-blue { color: #2196F3; }
.text-success { color: #4CAF50; }
.text-warning { color: #FF9800; }
.text-error { color: #F44336; }

.flex { display: flex; }
.flex-column { flex-direction: column; }
.flex-center { align-items: center; justify-content: center; }
.flex-between { justify-content: space-between; }
.flex-wrap { flex-wrap: wrap; }

.flex-1 { flex: 1; }

.mt-1 { margin-top: 8px; }
.mt-2 { margin-top: 16px; }
.mt-3 { margin-top: 24px; }
.mb-1 { margin-bottom: 8px; }
.mb-2 { margin-bottom: 16px; }
.mb-3 { margin-bottom: 24px; }

.p-1 { padding: 8px; }
.p-2 { padding: 16px; }
.p-3 { padding: 24px; }

.font-bold { font-weight: bold; }
.font-lg { font-size: 18px; }
.font-xl { font-size: 20px; }
.font-xxl { font-size: 24px; }

.text-center { text-align: center; }
.text-right { text-align: right; }

// 卡片样式
.card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  margin: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-gradient {
  background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
}

// 按钮样式
.btn-primary {
  background-color: #2196F3;
  color: #FFFFFF;
  border-radius: 8px;
  padding: 12px 24px;
  border: none;
  font-size: 16px;
}

.btn-primary:active {
  background-color: #1976D2;
}
</style>
