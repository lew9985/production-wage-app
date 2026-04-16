<template>
  <view class="line-shift-settings">
    <view class="modal-header">
      <text class="modal-title">产线与班次设置</text>
      <text class="modal-close" @click="$emit('close')">×</text>
    </view>

    <scroll-view class="modal-body" scroll-y>
      <!-- 产线管理 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">产线管理</text>
          <text class="add-btn" @click="showAddLine = true">+ 新增</text>
        </view>

        <view v-if="lines.length === 0" class="empty-tip">暂无产线</view>

        <view v-else class="list">
          <view v-for="line in lines" :key="line.id" class="list-item">
            <text class="item-name">{{ line.name }}</text>
            <text class="delete-btn" @click="deleteLine(line.id)">删除</text>
          </view>
        </view>
      </view>

      <!-- 班次管理 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">班次管理</text>
          <text class="add-btn" @click="showAddShift = true">+ 新增</text>
        </view>

        <view v-if="shifts.length === 0" class="empty-tip">暂无班次</view>

        <view v-else class="list">
          <view v-for="shift in shifts" :key="shift.id" class="list-item">
            <view class="item-info">
              <text class="item-code">{{ shift.code }}</text>
              <text class="item-name">{{ shift.name }}</text>
            </view>
            <view class="item-actions">
              <switch :checked="shift.hasSubsidy" @change="updateShiftSubsidy(shift.id, $event)" />
              <text class="delete-btn" @click="deleteShift(shift.id)">删除</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 新增产线弹窗 -->
    <view v-if="showAddLine" class="small-modal">
      <view class="small-modal-content">
        <text class="small-modal-title">新增产线</text>
        <input class="input-field" v-model="newLineName" placeholder="产线名称" />
        <view class="small-modal-actions">
          <button @click="showAddLine = false">取消</button>
          <button class="primary" @click="confirmAddLine">确定</button>
        </view>
      </view>
    </view>

    <!-- 新增班次弹窗 -->
    <view v-if="showAddShift" class="small-modal">
      <view class="small-modal-content">
        <text class="small-modal-title">新增班次</text>
        <input class="input-field" v-model="newShiftCode" placeholder="班次标识 (如 A/B/C)" />
        <input class="input-field" v-model="newShiftName" placeholder="班次名称 (如 白班/夜班)" />
        <view class="small-modal-actions">
          <button @click="showAddShift = false">取消</button>
          <button class="primary" @click="confirmAddShift">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { getAllLines, saveLine, deleteLine, getAllShifts, saveShift, deleteShift, updateShiftSubsidy as updateShiftSubsidyApi } from '../../../services/lineShift.service'

export default defineComponent({
  name: 'LineShiftSettings',
  emits: ['close'],
  setup(props, { emit }) {
    const lines = ref<any[]>([])
    const shifts = ref<any[]>([])
    const showAddLine = ref(false)
    const showAddShift = ref(false)
    const newLineName = ref('')
    const newShiftCode = ref('')
    const newShiftName = ref('')

    onMounted(async () => {
      await loadData()
    })

    async function loadData() {
      lines.value = await getAllLines()
      shifts.value = await getAllShifts()
    }

    async function confirmAddLine() {
      if (!newLineName.value) {
        uni.showToast({ title: '请输入产线名称', icon: 'none' })
        return
      }

      await saveLine({
        id: 'line_' + Date.now(),
        name: newLineName.value,
        createdAt: Date.now()
      })

      await loadData()
      showAddLine.value = false
      newLineName.value = ''
      uni.showToast({ title: '添加成功', icon: 'success' })
    }

    async function confirmAddShift() {
      if (!newShiftCode.value || !newShiftName.value) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }

      await saveShift({
        id: 'shift_' + Date.now(),
        code: newShiftCode.value,
        name: newShiftName.value,
        hasSubsidy: false,
        createdAt: Date.now()
      })

      await loadData()
      showAddShift.value = false
      newShiftCode.value = ''
      newShiftName.value = ''
      uni.showToast({ title: '添加成功', icon: 'success' })
    }

    async function deleteLine(id: string) {
      await deleteLine(id)
      await loadData()
      uni.showToast({ title: '删除成功', icon: 'success' })
    }

    async function deleteShift(id: string) {
      await deleteShift(id)
      await loadData()
      uni.showToast({ title: '删除成功', icon: 'success' })
    }

    async function updateShiftSubsidy(id: string, event: any) {
      await updateShiftSubsidyApi(id, event.detail.value)
      uni.showToast({ title: '已更新', icon: 'success' })
    }

    return {
      lines,
      shifts,
      showAddLine,
      showAddShift,
      newLineName,
      newShiftCode,
      newShiftName,
      confirmAddLine,
      confirmAddShift,
      deleteLine,
      deleteShift,
      updateShiftSubsidy
    }
  }
})
</script>

<style lang="scss" scoped>
.line-shift-settings {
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

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.add-btn {
  font-size: 14px;
  color: #2196F3;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #F5F5F5;
  border-radius: 8px;
}

.item-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.item-code {
  font-size: 16px;
  font-weight: bold;
  color: #2196F3;
  padding: 4px 8px;
  background-color: #E3F2FD;
  border-radius: 4px;
}

.item-name {
  font-size: 14px;
  color: #333333;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-btn {
  padding: 6px 12px;
  font-size: 14px;
  color: #F44336;
  background-color: #FFEBEE;
  border-radius: 4px;
}

.small-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
}

.small-modal-content {
  width: 80%;
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
}

.small-modal-title {
  display: block;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
}

.input-field {
  width: 100%;
  padding: 12px;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 16px;
}

.small-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.small-modal-actions button {
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
}

.small-modal-actions button.primary {
  background-color: #2196F3;
  color: #FFFFFF;
}
</style>
