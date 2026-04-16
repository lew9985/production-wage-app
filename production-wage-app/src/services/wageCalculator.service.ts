/**
 * 工资计算服务
 * 实现工资自动核算的核心逻辑
 */

import { DailyRecord, Product, SalaryParams, WageRecord, Worker } from '../types'
import { getAllProducts } from './product.service'
import { getSalaryParams } from './salary.service'

/**
 * 计算合格数量
 * 合格数量 = 投入数量 - 工费数量 - 机费数量 - 前序费数量 - 调机费数量 - 后发费数量 - 所有料废数量之和
 */
export function calculateQualifiedQuantity(record: DailyRecord): number {
  const wasteTotal = Object.values(record.wasteQuantities || {}).reduce((sum, qty) => sum + qty, 0)
  
  return record.inputQuantity - 
    record.laborCostQuantity - 
    record.machineCostQuantity - 
    record.previousCostQuantity - 
    record.debuggingCostQuantity - 
    record.subsequentCostQuantity - 
    wasteTotal
}

/**
 * 获取当日工时对应的超产数量
 */
function getOverproductionThreshold(rule: { hours8: number; hours10: number; hours12: number }, hours: number): number {
  if (hours >= 12) return rule.hours12
  if (hours >= 10) return rule.hours10
  return rule.hours8
}

/**
 * 计算超产数量和正产数量
 * 根据当日工时（8/10/12 小时）对应超产数量
 * 若合格数量 - 超产封顶数量 > 0，则超产数量 = 合格数量 - 超产封顶数量；否则超产数量 = 0
 * 正产数量 = 合格数量 - 超产数量
 */
export function calculateProductionQuantities(
  qualifiedQuantity: number,
  overproductionRule: { hours8: number; hours10: number; hours12: number; capQuantity: number },
  hours?: number
): { normalQuantity: number; overproductionQuantity: number } {
  const threshold = hours ? getOverproductionThreshold(overproductionRule, hours) : overproductionRule.hours8
  const cap = overproductionRule.capQuantity
  
  // 超产数量 = 合格数量 - 超产封顶数量（如果大于 0）
  const overproductionQuantity = Math.max(0, qualifiedQuantity - cap)
  
  // 正产数量 = 合格数量 - 超产数量（即不超过超产封顶的部分）
  const normalQuantity = qualifiedQuantity - overproductionQuantity
  
  return { normalQuantity, overproductionQuantity }
}

/**
 * 计算料废总金额
 * 料废总金额 = 各类料废数量 × 对应料废单价 之和
 */
export function calculateWasteAmount(record: DailyRecord, product: Product): number {
  let total = 0
  
  for (const [wasteTypeId, quantity] of Object.entries(record.wasteQuantities || {})) {
    const wasteType = product.wasteTypes.find(w => w.id === wasteTypeId)
    if (wasteType) {
      total += quantity * wasteType.unitPrice
    }
  }
  
  return total
}

/**
 * 计算计件工资
 * 计件工资 = 正产数量×正常单价 + 超产数量×正常单价×2 + 料废总金额
 */
export function calculatePieceworkWage(
  normalQuantity: number,
  overproductionQuantity: number,
  wasteAmount: number,
  normalPrice: number
): number {
  return normalQuantity * normalPrice + 
    overproductionQuantity * normalPrice * 2 + 
    wasteAmount
}

/**
 * 计算工费扣款
 * 工费扣款 = （当月实际工费数量 - 当月投入总量×对应产品工费比例）× 工费单价
 * 若实际工费 ≤ 允许工费，则扣款为 0
 */
export function calculateLaborCostDeduction(
  totalInput: number,
  totalLaborCost: number,
  laborRatio: number,
  laborRate: number
): number {
  const allowedLaborCost = totalInput * laborRatio
  const excessLaborCost = Math.max(0, totalLaborCost - allowedLaborCost)
  return excessLaborCost * laborRate
}

/**
 * 计算当日工资
 */
export function calculateDailyWage(
  record: DailyRecord,
  product: Product,
  salaryParams: SalaryParams
): {
  qualifiedQuantity: number
  normalQuantity: number
  overproductionQuantity: number
  wasteAmount: number
  hourlyWage: number
  pieceworkWage: number
  normalProductionAmount: number
  overproductionAmount: number
  subsidy: number
  mealDeduction: number
  totalWage: number
} {
  // 计算产量
  const qualifiedQuantity = calculateQualifiedQuantity(record)
  const { normalQuantity, overproductionQuantity } = calculateProductionQuantities(
    qualifiedQuantity,
    product.overproductionRule,
    record.isHourly ? record.hourlyHours : undefined
  )
  
  // 计算料废总金额
  const wasteAmount = calculateWasteAmount(record, product)
  
  // 计算计时工资
  const hourlyWage = record.isHourly ? record.hourlyHours * salaryParams.basePrice.hourlyRate : 0
  
  // 计算计件工资
  const pieceworkWage = calculatePieceworkWage(
    normalQuantity,
    overproductionQuantity,
    wasteAmount,
    product.normalPrice
  )
  
  // 正产金额和超产金额（用于明细展示）
  const normalProductionAmount = normalQuantity * product.normalPrice
  const overproductionAmount = overproductionQuantity * product.normalPrice * 2
  
  // 计算补贴
  const subsidy = record.hasSubsidy ? salaryParams.subsidyAndDeduction.nightShiftSubsidy : 0
  
  // 计算用餐扣费
  const mealDeduction = record.hasMeal ? record.mealCount * salaryParams.subsidyAndDeduction.mealDeduction : 0
  
  // 当日工资总额
  const totalWage = hourlyWage + pieceworkWage + subsidy - mealDeduction
  
  return {
    qualifiedQuantity,
    normalQuantity,
    overproductionQuantity,
    wasteAmount,
    hourlyWage,
    pieceworkWage,
    normalProductionAmount,
    overproductionAmount,
    subsidy,
    mealDeduction,
    totalWage
  }
}

/**
 * 计算个人某段时间的工资总额
 */
export function calculateWorkerWage(
  records: DailyRecord[],
  products: Product[],
  salaryParams: SalaryParams,
  workerId: string
): WageRecord {
  // 筛选该人员的记录
  const workerRecords = records.filter(r => r.workerId === workerId)
  
  if (workerRecords.length === 0) {
    throw new Error('未找到该人员的生产记录')
  }
  
  // 计算各项汇总
  let totalHourlyWage = 0
  let totalPieceworkWage = 0
  let totalNormalProductionAmount = 0
  let totalOverproductionAmount = 0
  let totalWasteAmount = 0
  let totalSubsidy = 0
  let totalMealDeduction = 0
  let totalLaborCostDeduction = 0
  
  const pieceworkDetails: string[] = []
  
  for (const record of workerRecords) {
    const product = products.find(p => p.id === record.productId)
    if (!product) continue
    
    const dailyWage = calculateDailyWage(record, product, salaryParams)
    
    totalHourlyWage += dailyWage.hourlyWage
    totalPieceworkWage += dailyWage.pieceworkWage
    totalNormalProductionAmount += dailyWage.normalProductionAmount
    totalOverproductionAmount += dailyWage.overproductionAmount
    totalWasteAmount += dailyWage.wasteAmount
    totalSubsidy += dailyWage.subsidy
    totalMealDeduction += dailyWage.mealDeduction
    
    pieceworkDetails.push(
      `${record.date} ${product.name}: 正产${dailyWage.normalQuantity}×${product.normalPrice} + ` +
      `超产${dailyWage.overproductionQuantity}×${product.normalPrice}×2 + 料废${dailyWage.wasteAmount}`
    )
  }
  
  // 计算工费扣款（按当月汇总计算）
  const totalInput = workerRecords.reduce((sum, r) => sum + r.inputQuantity, 0)
  const totalLaborCost = workerRecords.reduce((sum, r) => sum + r.laborCostQuantity, 0)
  
  // 使用第一条记录的产品工费比例（简化处理，实际应该按产品分别计算）
  const firstProduct = products.find(p => p.id === workerRecords[0]?.productId)
  const laborRatio = firstProduct?.laborRatio || 0
  totalLaborCostDeduction = calculateLaborCostDeduction(totalInput, totalLaborCost, laborRatio, salaryParams.basePrice.laborRate)
  
  // 计算奖励
  const qualityAward = salaryParams.fixedReward.qualityAward
  const hygieneAward = salaryParams.fixedReward.hygieneAward
  const attendanceAward = salaryParams.fixedReward.attendanceAward
  const seniorityAward = salaryParams.fixedReward.seniorityAward
  
  // 其他奖励和扣款（从自定义奖惩中获取）
  const otherAward = salaryParams.customRewards
    .filter(r => r.type === 'reward')
    .reduce((sum, r) => sum + r.amount, 0)
  const otherDeduction = salaryParams.customRewards
    .filter(r => r.type === 'deduction')
    .reduce((sum, r) => sum + r.amount, 0)
  
  // 社保扣费
  const socialSecurityDeduction = salaryParams.subsidyAndDeduction.socialSecurityDeduction
  
  // 计算工资总额
  const totalWage = 
    totalHourlyWage + 
    totalPieceworkWage + 
    totalSubsidy + 
    qualityAward + 
    hygieneAward + 
    attendanceAward + 
    seniorityAward + 
    otherAward - 
    totalMealDeduction - 
    socialSecurityDeduction - 
    totalLaborCostDeduction - 
    otherDeduction
  
  // 获取人员信息
  const workerIdValue = workerRecords[0]?.workerId || 'unknown'
  
  // 获取日期范围
  const dates = workerRecords.map(r => r.date).sort()
  const startDate = dates[0]
  const endDate = dates[dates.length - 1]
  
  const worker = { name: workerRecords[0]?.workerId || '未命名' }
  
  return {
    id: 'wage_' + Date.now(),
    worker: worker,
    workerName: workerRecords[0]?.workerId || '未命名',
    dateRange: {
      start: startDate,
      end: endDate
    },
    hourlyWage: totalHourlyWage,
    pieceworkWage: totalPieceworkWage,
    normalProductionAmount: totalNormalProductionAmount,
    overproductionAmount: totalOverproductionAmount,
    wasteAmount: totalWasteAmount,
    subsidy: totalSubsidy,
    mealDeduction: totalMealDeduction,
    socialSecurityDeduction,
    laborCostDeduction: totalLaborCostDeduction,
    otherDeduction,
    qualityAward,
    hygieneAward,
    attendanceAward,
    seniorityAward,
    otherAward,
    totalWage,
    calculationDetails: {
      pieceworkDetails,
      deductionDetails: [
        `用餐扣费：${workerRecords.reduce((sum, r) => sum + (r.hasMeal ? r.mealCount : 0), 0)}餐 × ${salaryParams.subsidyAndDeduction.mealDeduction}`,
        `社保扣费：${socialSecurityDeduction}`,
        `工费扣款：${totalLaborCostDeduction.toFixed(2)}（超出允许工费×工费单价）`,
        otherDeduction > 0 ? `其他扣款：${otherDeduction}` : ''
      ].filter(Boolean),
      rewardDetails: [
        `质量奖：${qualityAward}`,
        `卫生奖：${hygieneAward}`,
        `全勤奖：${attendanceAward}`,
        `工龄奖：${seniorityAward}`,
        otherAward > 0 ? `其他奖：${otherAward}` : ''
      ].filter(Boolean)
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}
