# 生产统计 + 工资计算 APP

基于 uni-app + Vue 3 开发的生产管理应用，用于记录生产数据、统计产量、自动计算工资。

## 核心功能

- ✅ 基础设置：产品信息、薪资参数、产线班次管理
- ✅ 数据录入：每日生产数据记录、自动计算合格/超产数量
- ✅ 生产统计：产量汇总、图表展示、工费扣款分析
- ✅ 工资统计：自动核算、明细追溯、批量导出

## 技术栈

- **框架**: uni-app + Vue 3 + TypeScript
- **状态管理**: Pinia
- **构建工具**: Vite
- **样式**: SCSS

## 项目结构

```
production-wage-app/
├── src/
│   ├── pages/              # 页面
│   │   ├── index/          # 首页
│   │   ├── basic-settings/ # 基础设置
│   │   ├── data-entry/     # 数据录入
│   │   ├── statistics/     # 生产统计
│   │   └── wage-stats/     # 工资统计
│   ├── components/         # 公共组件
│   ├── services/           # 业务服务层
│   ├── storage/            # 本地存储
│   ├── types/              # TypeScript 类型定义
│   ├── App.vue             # 根组件
│   ├── main.ts             # 入口文件
│   ├── manifest.json       # uni-app 配置
│   ├── pages.json          # 页面路由
│   └── uni.scss            # 全局样式
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# H5 开发
npm run dev:h5

# APP 开发（需 HBuilderX）
npm run dev:app
```

### 构建

```bash
# 构建 H5
npm run build:h5

# 构建 APP（需 HBuilderX）
npm run build:app
```

## 核心计算公式

### 合格数量
```
合格数量 = 投入数量 - 工费数量 - 机费数量 - 前序费数量 - 调机费数量 - 后发费数量 - 所有料废数量之和
```

### 超产数量
```
若 合格数量 - 超产封顶数量 > 0:
  超产数量 = 合格数量 - 超产封顶数量
否则:
  超产数量 = 0
```

### 正产数量
```
正产数量 = 合格数量 - 超产数量
```

### 工资总额
```
工资总额 = 
  计时工资 (计时小时数×计时单价) +
  计件工资 (正产数量×正常单价 + 超产数量×正常单价×2 + 料废总金额) +
  补贴 (夜班补贴等) -
  用餐扣费 - 社保扣费 - 工费扣款 - 其他扣款 +
  质量奖 + 卫生奖 + 全勤奖 + 工龄奖 + 其他奖
```

## 数据存储

- 使用 uni-app 本地存储 (uni.setStorage/uni.getStorage)
- 支持数据备份和恢复
- 预留服务器同步接口

## 开发计划

详见 `.monkeycode/specs/production-wage-app/tasklist.md`

## 注意事项

- 使用 HBuilderX 可获得最佳开发体验
- APP 端需要配置签名和证书
- 建议定期备份数据
