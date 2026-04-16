/**
 * 每日生产记录服务
 * 管理每日生产数据的 CRUD 操作
 */

import { StorageService } from '../storage'
import { DailyRecord } from '../types'

const DAILY_RECORDS_KEY = 'daily_records'

/**
 * 获取所有记录
 */
export async function getAllRecords(): Promise<DailyRecord[]> {
  const records = await StorageService.get<DailyRecord[]>(DAILY_RECORDS_KEY)
  return records || []
}

/**
 * 根据日期范围获取记录
 */
export async function getRecordsByDateRange(start: string, end: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.date >= start && r.date <= end)
}

/**
 * 根据日期获取记录
 */
export async function getRecordsByDate(date: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.date === date)
}

/**
 * 根据产线筛选记录
 */
export async function getRecordsByLine(productionLineId: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.productionLineId === productionLineId)
}

/**
 * 根据班次筛选记录
 */
export async function getRecordsByShift(shiftId: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.shiftId === shiftId)
}

/**
 * 根据产品筛选记录
 */
export async function getRecordsByProduct(productId: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.productId === productId)
}

/**
 * 保存记录
 */
export async function saveRecord(record: DailyRecord): Promise<void> {
  const records = await getAllRecords()
  
  const existingIndex = records.findIndex(r => r.id === record.id)
  
  if (existingIndex >= 0) {
    // 更新现有记录
    record.updatedAt = Date.now()
    records[existingIndex] = record
  } else {
    // 新增记录
    record.createdAt = Date.now()
    record.updatedAt = Date.now()
    records.push(record)
  }
  
  await StorageService.set(DAILY_RECORDS_KEY, records)
}

/**
 * 删除记录
 */
export async function deleteRecord(id: string): Promise<void> {
  const records = await getAllRecords()
  const filtered = records.filter(r => r.id !== id)
  await StorageService.set(DAILY_RECORDS_KEY, filtered)
}

/**
 * 批量删除记录
 */
export async function deleteRecords(ids: string[]): Promise<void> {
  const records = await getAllRecords()
  const filtered = records.filter(r => !ids.includes(r.id))
  await StorageService.set(DAILY_RECORDS_KEY, filtered)
}

/**
 * 获取记录总数
 */
export async function getRecordCount(): Promise<number> {
  const records = await getAllRecords()
  return records.length
}

/**
 * 获取指定人员的所有记录
 */
export async function getRecordsByWorker(workerId: string): Promise<DailyRecord[]> {
  const records = await getAllRecords()
  return records.filter(r => r.workerId === workerId)
}
