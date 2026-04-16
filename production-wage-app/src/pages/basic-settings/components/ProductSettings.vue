<template>
  <view class="product-settings">
    <view class="modal-header">
      <text class="modal-title">产品信息设置</text>
      <text class="modal-close" @click="$emit('close')">×</text>
    </view>

    <scroll-view class="modal-body" scroll-y>
      <!-- 产品列表 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">产品列表</text>
          <text class="add-btn" @click="showAddProduct = true">+ 新增产品</text>
        </view>

        <view v-if="products.length === 0" class="empty-tip">
          暂无产品，请点击右上角新增
        </view>

        <view v-else class="product-list">
          <view v-for="product in products" :key="product.id" class="product-item">
            <view class="product-info">
              <text class="product-name">{{ product.name }}</text>
              <text class="product-price">单价：¥{{ product.normalPrice }}</text>
            </view>
            <view class="product-actions">
              <text class="action-btn" @click="editProduct(product)">编辑</text>
              <text class="action-btn delete" @click="deleteProduct(product.id)">删除</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 料废类型管理 -->
      <view class="section">
        <text class="section-title">料废类型管理</text>
        <view class="waste-types">
          <view v-for="waste in tempWasteTypes" :key="waste.id" class="waste-item">
            <input class="waste-input" v-model="waste.name" placeholder="料废名称" />
            <input class="waste-input" v-model.number="waste.unitPrice" type="number" placeholder="单价" />
            <text class="delete-btn" @click="removeWasteType(waste.id)">删除</text>
          </view>
          <view class="add-waste-btn" @click="addWasteType">+ 添加料废类型</view>
        </view>
      </view>

      <!-- 超产规则 -->
      <view class="section">
        <text class="section-title">超产规则</text>
        <view class="form-row">
          <text class="form-label">8 小时超产数量</text>
          <input class="form-input" v-model.number="tempOverproduction.hours8" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">10 小时超产数量</text>
          <input class="form-input" v-model.number="tempOverproduction.hours10" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">12 小时超产数量</text>
          <input class="form-input" v-model.number="tempOverproduction.hours12" type="number" />
        </view>
        <view class="form-row">
          <text class="form-label">超产封顶数量</text>
          <input class="form-input" v-model.number="tempOverproduction.capQuantity" type="number" />
        </view>
      </view>

      <!-- 工费比例 -->
      <view class="section">
        <text class="section-title">工费比例</text>
        <view class="form-row">
          <text class="form-label">工费比例</text>
          <input class="form-input" v-model.number="tempLaborRatio" type="number" step="0.01" max="1" />
        </view>
        <text class="form-tip">范围：0-1，例如 0.05 表示 5%</text>
      </view>
    </scroll-view>

    <view class="modal-footer">
      <button class="cancel-btn" @click="$emit('close')">取消</button>
      <button class="save-btn" @click="saveProduct">保存</button>
    </view>

    <!-- 新增产品弹窗 -->
    <view v-if="showAddProduct" class="small-modal">
      <view class="small-modal-content">
        <text class="small-modal-title">新增产品</text>
        <input class="input-field" v-model="newProductName" placeholder="产品名称" />
        <input class="input-field" v-model.number="newProductPrice" type="number" placeholder="正常单价" />
        <view class="small-modal-actions">
          <button @click="showAddProduct = false">取消</button>
          <button class="primary" @click="confirmAddProduct">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { Product, WasteType, OverproductionRule } from '../../../types'
import { getAllProducts, saveProduct, deleteProduct as deleteProductApi } from '../../../services/product.service'

export default defineComponent({
  name: 'ProductSettings',
  emits: ['close'],
  setup() {
    const products = ref<Product[]>([])
    const selectedProduct = ref<Product | null>(null)
    const showAddProduct = ref(false)
    const newProductName = ref('')
    const newProductPrice = ref(0)

    onMounted(async () => {
      await loadProducts()
    })

    async function loadProducts() {
      products.value = await getAllProducts()
    }

    function editProduct(product: Product) {
      selectedProduct.value = product
      tempWasteTypes.value = [...product.wasteTypes]
      tempOverproduction.value = { ...product.overproductionRule }
      tempLaborRatio.value = product.laborRatio
    }

    function addWasteType() {
      tempWasteTypes.value.push({
        id: 'waste_' + Date.now(),
        name: '',
        unitPrice: 0
      })
    }

    function removeWasteType(id: string) {
      tempWasteTypes.value = tempWasteTypes.value.filter(w => w.id !== id)
    }

    async function confirmAddProduct() {
      if (!newProductName.value || newProductPrice.value <= 0) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }

      const product: Product = {
        id: 'product_' + Date.now(),
        name: newProductName.value,
        normalPrice: newProductPrice.value,
        wasteTypes: [],
        overproductionRule: {
          hours8: 100,
          hours10: 150,
          hours12: 200,
          capQuantity: 300
        },
        laborRatio: 0.05,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      await saveProduct(product)
      await loadProducts()
      showAddProduct.value = false
      newProductName.value = ''
      newProductPrice.value = 0

      uni.showToast({ title: '添加成功', icon: 'success' })
    }

    async function saveProduct() {
      if (!selectedProduct.value) return

      const product: Product = {
        ...selectedProduct.value,
        wasteTypes: tempWasteTypes.value,
        overproductionRule: tempOverproduction.value,
        laborRatio: tempLaborRatio.value,
        updatedAt: Date.now()
      }

      await saveProduct(product)
      await loadProducts()

      uni.showToast({ title: '保存成功', icon: 'success' })
      emit('close')
    }

    async function deleteProduct(id: string) {
      try {
        await deleteProductApi(id)
        await loadProducts()
        uni.showToast({ title: '删除成功', icon: 'success' })
      } catch (error) {
        uni.showToast({ title: '删除失败', icon: 'none' })
      }
    }

    return {
      products,
      selectedProduct,
      showAddProduct,
      newProductName,
      newProductPrice,
      tempWasteTypes,
      tempOverproduction,
      tempLaborRatio,
      loadProducts,
      editProduct,
      addWasteType,
      removeWasteType,
      confirmAddProduct,
      saveProduct,
      deleteProduct
    }
  }
})
</script>

<style lang="scss" scoped>
.product-settings {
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
  padding: 4px 8px;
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

.product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #F5F5F5;
  border-radius: 8px;
}

.product-info {
  flex: 1;
}

.product-name {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333333;
  margin-bottom: 4px;
}

.product-price {
  display: block;
  font-size: 14px;
  color: #666666;
}

.product-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  font-size: 14px;
  color: #2196F3;
  background-color: #E3F2FD;
  border-radius: 4px;
}

.action-btn.delete {
  color: #F44336;
  background-color: #FFEBEE;
}

.waste-types {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.waste-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.waste-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 4px;
  font-size: 14px;
}

.delete-btn {
  padding: 8px 12px;
  color: #F44336;
  background-color: #FFEBEE;
  border-radius: 4px;
  font-size: 14px;
}

.add-waste-btn {
  padding: 12px;
  text-align: center;
  color: #2196F3;
  background-color: #E3F2FD;
  border-radius: 8px;
  font-size: 14px;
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
  width: 200px;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 4px;
  font-size: 14px;
}

.form-tip {
  font-size: 12px;
  color: #999999;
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
