// 料废类型
export interface WasteType {
  id: string
  name: string
  unitPrice: number
}

// 超产规则
export interface OverproductionRule {
  hours8: number    // 8 小时对应的超产数量
  hours10: number   // 10 小时对应的超产数量
  hours12: number   // 12 小时对应的超产数量
  capQuantity: number  // 超产封顶数量
}

// 产品数据模型
export interface Product {
  id: string
  name: string
  normalPrice: number          // 正常单价
  wasteTypes: WasteType[]      // 料废类型列表
  overproductionRule: OverproductionRule  // 超产规则
  laborRatio: number           // 工费比例（0-1 之间的小数）
  createdAt: number
  updatedAt: number
}

// 基础单价设置
export interface BasePrice {
  hourlyRate: number      // 计时单价
  laborRate: number       // 工费单价
}

// 固定奖惩
export interface FixedReward {
  qualityAward: number    // 质量奖
  hygieneAward: number    // 卫生奖
  attendanceAward: number // 全勤奖
  seniorityAward: number  // 工龄奖
}

// 补贴与扣费
export interface SubsidyAndDeduction {
  nightShiftSubsidy: number  // 夜班补贴
  mealDeduction: number      // 每餐扣费标准
  socialSecurityDeduction: number  // 社保扣费
}

// 自定义奖惩
export interface CustomReward {
  id: string
  name: string
  amount: number
  type: 'reward' | 'deduction'
}

// 薪资参数
export interface SalaryParams {
  id: string
  basePrice: BasePrice
  fixedReward: FixedReward
  subsidyAndDeduction: SubsidyAndDeduction
  customRewards: CustomReward[]
  createdAt: number
  updatedAt: number
}

// 产线模型
export interface ProductionLine {
  id: string
  name: string
  createdAt: number
}

// 班次模型
export interface Shift {
  id: string
  code: string        // 班次标识，如 A、B、C
  name: string        // 班次名称，如 白班、夜班、中班
  hasSubsidy: boolean // 是否有补贴（如夜班补贴）
  createdAt: number
}

// 每日生产记录
export interface DailyRecord {
  id: string
  date: string                // 日期 YYYY-MM-DD
  productionLineId: string    // 产线 ID
  shiftId: string            // 班次 ID
  productId: string          // 产品 ID
  
  // 班次附加设置
  hasSubsidy: boolean        // 是否有补贴
  hasMeal: boolean           // 是否用餐
  mealCount: number          // 用餐餐数
  
  // 核心数据录入
  inputQuantity: number      // 投入数量
  laborCostQuantity: number  // 工费数量
  machineCostQuantity: number // 机费数量
  previousCostQuantity: number // 前序费数量
  debuggingCostQuantity: number // 调机费数量
  subsequentCostQuantity: number // 后发费数量
  
  // 料废录入 (key: wasteTypeId, value: quantity)
  wasteQuantities: Record<string, number>
  
  // 计时设置
  isHourly: boolean          // 是否计时
  hourlyHours: number        // 计时小时数
  
  // 自动计算字段
  qualifiedQuantity: number  // 合格数量
  normalQuantity: number     // 正产数量
  overproductionQuantity: number // 超产数量
  
  workerId?: string          // 人员 ID（可选，用于个人工资统计）
  
  createdAt: number
  updatedAt: number
}

// 人员信息
export interface Worker {
  id: string
  name: string
  createdAt: number
}

// 工资记录
export interface WageRecord {
  id: string
  workerId: string
  workerName: string
  dateRange: {
    start: string  // YYYY-MM-DD
    end: string    // YYYY-MM-DD
  }
  
  // 工资核算明细
  hourlyWage: number           // 计时工资
  pieceworkWage: number        // 计件工资（含正产、超产、料废）
  normalProductionAmount: number  // 正产金额
  overproductionAmount: number    // 超产金额
  wasteAmount: number          // 料废总金额
  
  subsidy: number              // 补贴总额
  mealDeduction: number        // 用餐扣费
  socialSecurityDeduction: number // 社保扣费
  laborCostDeduction: number   // 工费扣款
  otherDeduction: number       // 其他扣款
  
  qualityAward: number         // 质量奖
  hygieneAward: number         // 卫生奖
  attendanceAward: number      // 全勤奖
  seniorityAward: number       // 工龄奖
  otherAward: number           // 其他奖
  
  totalWage: number            // 工资总额
  
  // 计算依据（用于追溯）
  calculationDetails: {
    pieceworkDetails: string[]
    deductionDetails: string[]
    rewardDetails: string[]
  }
  
  createdAt: number
  updatedAt: number
}

// 统计数据
export interface StatisticsData {
  dateRange: {
    start: string
    end: string
  }
  productionLineId?: string
  shiftId?: string
  productId?: string
  
  // 基础产量统计
  totalInput: number           // 总投入数量
  totalQualified: number       // 总合格数量
  totalNormal: number          // 总正产数量
  totalOverproduction: number  // 总超产数量
  
  // 各类费用统计
  totalLaborCost: number       // 总工费数量
  totalMachineCost: number     // 总机费数量
  totalPreviousCost: number    // 总前序费数量
  totalDebuggingCost: number   // 总调机费数量
  totalSubsequentCost: number  // 总后发费数量
  totalWaste: number           // 总料废数量
  totalWasteAmount: number     // 总料废金额
  
  // 工费专项统计
  allowedLaborCost: number     // 允许工费数量（投入总量×工费比例）
  actualLaborCost: number      // 实际工费数量
  laborCostDeduction: number   // 工费扣款
  laborCostDeductionAmount: number // 工费扣款金额
  
  // 工资统计
  totalHourlyWage: number      // 总计时工资
  totalPieceworkWage: number   // 总计件工资
  totalSubsidy: number         // 总补贴
  totalDeduction: number       // 总扣费
  totalReward: number          // 总奖励
  grandTotal: number           // 工资总额
}

// 图表数据
export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string | string[]
  }[]
}
