/**
 * 本地存储服务
 * 封装 uni-app 的 storage API，提供统一的数据持久化接口
 */

const STORAGE_PREFIX = 'production_wage_'

/**
 * 存储工具类
 */
export class StorageService {
  /**
   * 保存数据到本地存储
   */
  static async set<T>(key: string, value: T): Promise<void> {
    try {
      await uni.setStorage({
        key: STORAGE_PREFIX + key,
        data: value
      })
    } catch (error) {
      console.error('Storage set error:', error)
      throw error
    }
  }

  /**
   * 从本地存储获取数据
   */
  static async get<T>(key: string): Promise<T | null> {
    try {
      const res = await uni.getStorage({
        key: STORAGE_PREFIX + key
      })
      return res.data as T
    } catch (error) {
      // 数据不存在时返回 null
      return null
    }
  }

  /**
   * 删除存储数据
   */
  static async remove(key: string): Promise<void> {
    try {
      await uni.removeStorage({
        key: STORAGE_PREFIX + key
      })
    } catch (error) {
      console.error('Storage remove error:', error)
      throw error
    }
  }

  /**
   * 获取所有密钥
   */
  static async keys(): Promise<string[]> {
    try {
      const res = await uni.getStorageInfo()
      return res.keys
        .filter(key => key.startsWith(STORAGE_PREFIX))
        .map(key => key.replace(STORAGE_PREFIX, ''))
    } catch (error) {
      console.error('Storage keys error:', error)
      return []
    }
  }

  /**
   * 清空所有存储数据
   */
  static async clear(): Promise<void> {
    try {
      const keys = await this.keys()
      for (const key of keys) {
        await this.remove(key)
      }
    } catch (error) {
      console.error('Storage clear error:', error)
      throw error
    }
  }

  /**
   * 导出所有数据为 JSON
   */
  static async exportAll(): Promise<string> {
    try {
      const keys = await this.keys()
      const data: Record<string, any> = {}
      
      for (const key of keys) {
        const value = await this.get(key)
        if (value !== null) {
          data[key] = value
        }
      }
      
      return JSON.stringify(data, null, 2)
    } catch (error) {
      console.error('Storage export error:', error)
      throw error
    }
  }

  /**
   * 从 JSON 导入数据
   */
  static async importAll(jsonString: string): Promise<void> {
    try {
      const data = JSON.parse(jsonString)
      
      // 先清空现有数据
      await this.clear()
      
      // 导入新数据
      for (const [key, value] of Object.entries(data)) {
        await this.set(key, value)
      }
    } catch (error) {
      console.error('Storage import error:', error)
      throw error
    }
  }

  /**
   * 批量保存数据
   */
  static async setMany(items: Array<{ key: string; value: any }>): Promise<void> {
    try {
      for (const item of items) {
        await this.set(item.key, item.value)
      }
    } catch (error) {
      console.error('Storage setMany error:', error)
      throw error
    }
  }

  /**
   * 批量获取数据
   */
  static async getMany(keys: string[]): Promise<Record<string, any>> {
    try {
      const result: Record<string, any> = {}
      
      for (const key of keys) {
        const value = await this.get(key)
        if (value !== null) {
          result[key] = value
        }
      }
      
      return result
    } catch (error) {
      console.error('Storage getMany error:', error)
      return {}
    }
  }
}
