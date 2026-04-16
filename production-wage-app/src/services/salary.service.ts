/**
 * 薪资参数服务
 * 管理薪资参数的 CRUD 操作
 */

import { StorageService } from '../storage'
import { SalaryParams, CustomReward } from '../types'

const SALARY_PARAMS_KEY = 'salary_params'

/**
 * 获取薪资参数
 */
export async function getSalaryParams(): Promise<SalaryParams | null> {
  const params = await StorageService.get<SalaryParams>(SALARY_PARAMS_KEY)
  return params || null
}

/**
 * 保存薪资参数（只保留一份）
 */
export async function saveSalaryParams(params: Omit<SalaryParams, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  const existing = await getSalaryParams()
  
  const updatedParams: SalaryParams = {
    ...params,
    id: existing?.id || 'default',
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now()
  }
  
  await StorageService.set(SALARY_PARAMS_KEY, updatedParams)
}

/**
 * 添加工费单价
 */
export async function updateBasePrice(basePrice: { hourlyRate: number; laborRate: number }): Promise<void> {
  const existing = await getSalaryParams()
  await saveSalaryParams({
    basePrice,
    fixedReward: existing?.fixedReward || {
      qualityAward: 0,
      hygieneAward: 0,
      attendanceAward: 0,
      seniorityAward: 0
    },
    subsidyAndDeduction: existing?.subsidyAndDeduction || {
      nightShiftSubsidy: 0,
      mealDeduction: 0,
      socialSecurityDeduction: 0
    },
    customRewards: existing?.customRewards || []
  })
}

/**
 * 更新固定奖惩
 */
export async function updateFixedReward(fixedReward: {
  qualityAward: number
  hygieneAward: number
  attendanceAward: number
  seniorityAward: number
}): Promise<void> {
  const existing = await getSalaryParams()
  await saveSalaryParams({
    basePrice: existing?.basePrice || { hourlyRate: 0, laborRate: 0 },
    fixedReward,
    subsidyAndDeduction: existing?.subsidyAndDeduction || {
      nightShiftSubsidy: 0,
      mealDeduction: 0,
      socialSecurityDeduction: 0
    },
    customRewards: existing?.customRewards || []
  })
}

/**
 * 更新补贴与扣费
 */
export async function updateSubsidyAndDeduction(subsidyAndDeduction: {
  nightShiftSubsidy: number
  mealDeduction: number
  socialSecurityDeduction: number
}): Promise<void> {
  const existing = await getSalaryParams()
  await saveSalaryParams({
    basePrice: existing?.basePrice || { hourlyRate: 0, laborRate: 0 },
    fixedReward: existing?.fixedReward || {
      qualityAward: 0,
      hygieneAward: 0,
      attendanceAward: 0,
      seniorityAward: 0
    },
    subsidyAndDeduction,
    customRewards: existing?.customRewards || []
  })
}

/**
 * 添加自定义奖惩
 */
export async function addCustomReward(reward: Omit<CustomReward, 'id'>): Promise<void> {
  const existing = await getSalaryParams()
  const newReward: CustomReward = {
    ...reward,
    id: 'reward_' + Date.now()
  }
  
  await saveSalaryParams({
    basePrice: existing?.basePrice || { hourlyRate: 0, laborRate: 0 },
    fixedReward: existing?.fixedReward || {
      qualityAward: 0,
      hygieneAward: 0,
      attendanceAward: 0,
      seniorityAward: 0
    },
    subsidyAndDeduction: existing?.subsidyAndDeduction || {
      nightShiftSubsidy: 0,
      mealDeduction: 0,
      socialSecurityDeduction: 0
    },
    customRewards: [...(existing?.customRewards || []), newReward]
  })
}

/**
 * 删除自定义奖惩
 */
export async function deleteCustomReward(id: string): Promise<void> {
  const existing = await getSalaryParams()
  const filtered = existing?.customRewards.filter(r => r.id !== id) || []
  
  await saveSalaryParams({
    basePrice: existing?.basePrice || { hourlyRate: 0, laborRate: 0 },
    fixedReward: existing?.fixedReward || {
      qualityAward: 0,
      hygieneAward: 0,
      attendanceAward: 0,
      seniorityAward: 0
    },
    subsidyAndDeduction: existing?.subsidyAndDeduction || {
      nightShiftSubsidy: 0,
      mealDeduction: 0,
      socialSecurityDeduction: 0
    },
    customRewards: filtered
  })
}
