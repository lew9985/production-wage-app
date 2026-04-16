/**
 * 产品数据服务
 * 管理产品信息的 CRUD 操作
 */

import { StorageService } from '../storage'
import { Product } from '../types'

const PRODUCTS_KEY = 'products'

/**
 * 获取所有产品
 */
export async function getAllProducts(): Promise<Product[]> {
  const products = await StorageService.get<Product[]>(PRODUCTS_KEY)
  return products || []
}

/**
 * 根据 ID 获取产品
 */
export async function getProductById(id: string): Promise<Product | null> {
  const products = await getAllProducts()
  return products.find(p => p.id === id) || null
}

/**
 * 保存产品（新增或更新）
 */
export async function saveProduct(product: Product): Promise<void> {
  const products = await getAllProducts()
  
  const existingIndex = products.findIndex(p => p.id === product.id)
  
  if (existingIndex >= 0) {
    // 更新现有产品
    product.updatedAt = Date.now()
    products[existingIndex] = product
  } else {
    // 新增产品
    product.createdAt = Date.now()
    product.updatedAt = Date.now()
    products.push(product)
  }
  
  await StorageService.set(PRODUCTS_KEY, products)
}

/**
 * 删除产品
 */
export async function deleteProduct(id: string): Promise<void> {
  const products = await getAllProducts()
  const filtered = products.filter(p => p.id !== id)
  await StorageService.set(PRODUCTS_KEY, filtered)
}

/**
 * 批量删除产品
 */
export async function deleteProducts(ids: string[]): Promise<void> {
  const products = await getAllProducts()
  const filtered = products.filter(p => !ids.includes(p.id))
  await StorageService.set(PRODUCTS_KEY, filtered)
}

/**
 * 获取产品总数
 */
export async function getProductCount(): Promise<number> {
  const products = await getAllProducts()
  return products.length
}
