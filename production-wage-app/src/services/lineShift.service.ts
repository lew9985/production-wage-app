/**
 * 产线与班次服务
 * 管理产线和班次的 CRUD 操作
 */

import { StorageService } from '../storage'
import { ProductionLine, Shift } from '../types'

const LINES_KEY = 'production_lines'
const SHIFTS_KEY = 'shifts'

// ============ 产线管理 ============

/**
 * 获取所有产线
 */
export async function getAllLines(): Promise<ProductionLine[]> {
  const lines = await StorageService.get<ProductionLine[]>(LINES_KEY)
  return lines || []
}

/**
 * 根据 ID 获取产线
 */
export async function getLineById(id: string): Promise<ProductionLine | null> {
  const lines = await getAllLines()
  return lines.find(l => l.id === id) || null
}

/**
 * 保存产线（新增或更新）
 */
export async function saveLine(line: ProductionLine): Promise<void> {
  const lines = await getAllLines()
  
  const existingIndex = lines.findIndex(l => l.id === line.id)
  
  if (existingIndex >= 0) {
    // 更新现有产线
    lines[existingIndex] = line
  } else {
    // 新增产线
    line.createdAt = Date.now()
    lines.push(line)
  }
  
  await StorageService.set(LINES_KEY, lines)
}

/**
 * 删除产线
 */
export async function deleteLine(id: string): Promise<void> {
  const lines = await getAllLines()
  const filtered = lines.filter(l => l.id !== id)
  await StorageService.set(LINES_KEY, filtered)
}

// ============ 班次管理 ============

/**
 * 获取所有班次
 */
export async function getAllShifts(): Promise<Shift[]> {
  const shifts = await StorageService.get<Shift[]>(SHIFTS_KEY)
  
  // 如果没有班次，初始化默认班次
  if (!shifts || shifts.length === 0) {
    const defaultShifts: Shift[] = [
      { id: 'shift_a', code: 'A', name: '白班', hasSubsidy: false, createdAt: Date.now() },
      { id: 'shift_b', code: 'B', name: '夜班', hasSubsidy: true, createdAt: Date.now() },
      { id: 'shift_c', code: 'C', name: '中班', hasSubsidy: false, createdAt: Date.now() }
    ]
    await StorageService.set(SHIFTS_KEY, defaultShifts)
    return defaultShifts
  }
  
  return shifts
}

/**
 * 根据 ID 获取班次
 */
export async function getShiftById(id: string): Promise<Shift | null> {
  const shifts = await getAllShifts()
  return shifts.find(s => s.id === id) || null
}

/**
 * 保存班次（新增或更新）
 */
export async function saveShift(shift: Shift): Promise<void> {
  const shifts = await getAllShifts()
  
  const existingIndex = shifts.findIndex(s => s.id === shift.id)
  
  if (existingIndex >= 0) {
    // 更新现有班次
    shifts[existingIndex] = shift
  } else {
    // 新增班次
    shift.createdAt = Date.now()
    shifts.push(shift)
  }
  
  await StorageService.set(SHIFTS_KEY, shifts)
}

/**
 * 删除班次
 */
export async function deleteShift(id: string): Promise<void> {
  const shifts = await getAllShifts()
  const filtered = shifts.filter(s => s.id !== id)
  await StorageService.set(SHIFTS_KEY, filtered)
}

/**
 * 更新班次补贴关联
 */
export async function updateShiftSubsidy(id: string, hasSubsidy: boolean): Promise<void> {
  const shift = await getShiftById(id)
  if (shift) {
    await saveShift({ ...shift, hasSubsidy })
  }
}
