
# XingHealth

跨平台健康追踪应用 — 运动 · 饮食 · 睡眠，全方位管理你的健康数据。

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/React_Native-0.73-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/Expo-SDK_50-000020?logo=expo" />
  <img src="https://img.shields.io/badge/Fastify-4.26-000000?logo=fastify" />
  <img src="https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/Prisma-5.8-2D3748?logo=prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql" />
  <img src="https://img.shields.io/badge/pnpm-8.15-F69220?logo=pnpm" />
  <img src="https://img.shields.io/badge/Turborepo-2.x-EF4444?logo=turborepo" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
</p>

---

## 架构总览

```
┌─────────────────────────────────────────────────────────┐
│                  pnpm Monorepo + Turborepo               │
├──────────────┬──────────────┬──────────────┬────────────┤
│   apps/web   │ apps/mobile  │services/api  │services/   │
│  Vite+React  │ Expo SDK 50  │Fastify+Prisma│sleep-      │
│ TailwindCSS  │ NativeBase   │ PostgreSQL   │analysis    │
│  React 18    │ Zustand      │   JWT Auth   │ FastAPI    │
└──────────────┴──────────────┴──────────────┴────────────┘
                         ↕
               packages/shared (公共类型)
```

| 层 | 技术栈 | 端口 |
|----|--------|------|
| **Web 端** | Vite + React 18 + TailwindCSS + Zustand | `5173` |
| **移动端** | Expo SDK 50 + React Native 0.73 + NativeBase | `8081` |
| **Node.js API** | Fastify + Prisma + PostgreSQL + JWT | `3001` |
| **Python 分析** | FastAPI + Pydantic + numpy | `3002` |
| **共享类型** | TypeScript 严格模式，10+ 枚举 + 泛型 | — |

---

## 快速开始

### 环境要求

- **Node.js** ≥ 18
- **pnpm** ≥ 8（`npm install -g pnpm`）
- **Docker**（用于 PostgreSQL）
- **Python** ≥ 3.11（用于睡眠分析服务）

### 快捷启动（推荐）

```bash
# 首次使用：环境检查
pnpm setup:check

# 首次使用：一键安装依赖 + 启动 DB + 迁移 + 种子 + Python 包
pnpm setup

# 并行启动全部服务（DB + API + Python + Web）
pnpm dev:all
```

### 双击启动（Windows 桌面快捷方式）

```bash
# 1. 双击运行，自动创建桌面快捷方式
create-shortcut.bat

# 2. 或者直接双击项目根目录的
start.bat      # 启动全部服务（自动检测环境 + 打开浏览器）
stop.bat       # 停止全部服务（释放端口 + 关闭 Docker）
```

> `start.bat` 内置 8 步自动检测：Node.js → pnpm → Docker → PostgreSQL → node_modules → .env → 数据库迁移 → 启动服务。缺什么自动补什么。

启动后访问：
- **Web** → `http://localhost:5173`
- **API 文档** (Swagger) → `http://localhost:3002/docs`
- **Prisma Studio** → `pnpm db:studio`

### 日常开发

```bash
pnpm db:up          # 启动 PostgreSQL
pnpm dev:all        # 一键启动全部服务
pnpm dev:web        # 仅启动 Web 前端
pnpm dev:api        # 仅启动 Node.js API
pnpm dev:sleep      # 仅启动 Python 睡眠分析
pnpm dev:mobile     # 仅启动 Expo 移动端
```

### 数据库管理

```bash
pnpm db:init        # 首次迁移 + 种子数据
pnpm db:reset       # 重建数据库（清空数据）
pnpm db:studio      # Prisma Studio 可视化
pnpm db:up          # 启动 PostgreSQL 容器
pnpm db:down        # 停止 PostgreSQL 容器
```

### 手动启动（多终端）

```bash
# 终端 1 — PostgreSQL
docker compose up -d

# 终端 2 — Node.js API（端口 3001）
cd services/api && pnpm dev

# 终端 3 — Python 睡眠分析（端口 3002）
cd services/sleep-analysis && python main.py

# 终端 4 — Web 前端（端口 5173）
cd apps/web && pnpm dev

# 终端 5 — 移动端（端口 8081，可选）
cd apps/mobile && pnpm dev
```

---

## 项目结构

```
XingHealth/
├── docker-compose.yml              # PostgreSQL 16
├── turbo.json                      # Turborepo 任务编排
├── tsconfig.base.json              # 共享 TypeScript 配置
├── pnpm-workspace.yaml
│
├── packages/
│   └── shared/                     # @xing-health/shared
│       └── src/types/health.ts     # UserProfile · WorkoutRecord ·
│                                   # DietRecord · SleepRecord +
│                                   # 10+ 枚举 8+ 泛型
│
├── apps/
│   ├── web/                        # @xing-health/web
│   │   ├── src/
│   │   │   ├── pages/              # Dashboard · Workout · Diet · Sleep · Profile
│   │   │   ├── components/         # Layout（响应式双导航）
│   │   │   ├── store/              # healthStore（Zustand）
│   │   │   └── api/                # API 客户端
│   │   └── tailwind.config.ts      # 暗色主题 · brand/surface 色板
│   │
│   └── mobile/                     # @xing-health/mobile
│       ├── App.tsx                 # Bottom Tab 导航
│       └── src/
│           ├── screens/            # 7 个屏幕组件
│           ├── components/         # TimeWheel 时间轮盘
│           ├── stores/             # workoutStore · dietStore · sleepStore
│           └── api/                # API 客户端 + 睡眠分析
│
├── services/
│   ├── api/                        # @xing-health/api
│   │   ├── prisma/
│   │   │   ├── schema.prisma       # 4 张表数据模型
│   │   │   └── seed.ts             # 512 条种子数据
│   │   └── src/
│   │       ├── server.ts           # Fastify 工厂 + JWT 鉴权
│   │       ├── lib/prisma.ts       # Prisma 单例
│   │       └── routes/
│   │           ├── health.ts       # 用户/运动/饮食/睡眠 CRUD
│   │           ├── diet.ts         # 饮食当日汇总
│   │           ├── dashboard.ts    # 仪表盘聚合数据
│   │           └── food.ts         # Open Food Facts 搜索代理
│   │
│   └── sleep-analysis/            # Python 微服务
│       ├── models.py              # Pydantic 严格校验
│       ├── services/
│       │   ├── sleep_calculator.py  # 睡眠阶段推断引擎
│       │   └── trend_analyzer.py    # 30天趋势 + 改善建议
│       └── routers/sleep.py       # /analyze · /trend
```

---

## 功能

### 🏃 运动追踪

- **计时记录**：`useTimer` Hook，MM:SS 实时显示，`useRef` 漂移补偿
- **10 种运动类型**：跑步/骑行/游泳/HIIT/瑜伽……
- **历史列表**：按日期分组（过去 7 天），`date-fns` + `zhCN` 相对标签
- **API**：`GET/POST/DELETE /api/workouts`，分页 + 日期筛选

### 🥗 饮食追踪

- **营养进度条**：卡路里/蛋白质/碳水/脂肪 vs 目标值，超目标红色预警
- **四餐分区**：早餐/午餐/晚餐/零食独立展示
- **食物搜索**：弹窗搜索 → 后端代理 Open Food Facts → 清洁营养数据
- **份量换算**：输入克数 → `factor × per_100g` → 实时营养预览
- **当日汇总**：`GET /api/diet?userId&date` 返回 `{ records, totals }`

### 😴 睡眠分析

- **时间轮盘**：双列 `FlatList` + `snapToInterval` 吸附
- **阶段推断**（无传感器）：前25%入睡 → 中50%深睡/REM → 后25%浅睡/REM
- **30 天趋势**：平均时长/效率/规律性评分 + 最佳/最差日期
- **改善建议**：3 条优先级生成（规律性 > 效率 > 时长 > 质量）
- **图表**：7 天柱状图 + 30 天折线图 + 圆环评分卡（SVG 手绘）

---

## 数据模型

```
UserProfile (1) ──┬── (N) WorkoutRecord    type/duration/calories
                   ├── (N) DietRecord        foodName/calories/P/C/F/mealType
                   └── (N) SleepRecord       startTime/endTime/quality/deep/REM
```

PostgreSQL 16，Prisma ORM，种子数据 512 条（3 用户 × 30 天）。

---

## API 端点

### Node.js API（3001）

| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| GET | `/api/health` | — | 健康检查 |
| GET | `/api/health/dashboard` | — | 仪表盘聚合数据 |
| GET | `/api/profile` | JWT | 获取用户档案 |
| POST | `/api/profile` | JWT | 创建用户档案 |
| PUT | `/api/profile` | JWT | 更新用户档案 |
| GET | `/api/workouts` | JWT | 运动记录（分页） |
| POST | `/api/workouts` | JWT | 新增运动记录 |
| DELETE | `/api/workouts/:id` | JWT | 删除运动记录 |
| GET | `/api/diet?userId&date` | JWT | 当日饮食 + 汇总 |
| POST | `/api/diet` | JWT | 新增饮食记录 |
| DELETE | `/api/diet/:id` | JWT | 删除饮食记录 |
| GET | `/api/food/search?query` | — | 食物搜索代理 |

### Python 分析服务（3002）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/sleep/analyze` | 单次睡眠阶段推断 |
| POST | `/api/sleep/trend` | 30 天趋势 + 改善建议 |
| GET | `/api/health` | 健康检查 |

---

## 环境变量

### services/api/.env

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/xinghealth?schema=public"
JWT_SECRET="dev-secret-change-me"
PORT=3001
HOST="0.0.0.0"
```

### apps/web（可选）

```env
VITE_API_URL="http://localhost:3001/api"
```

---

## 常用命令

```bash
# 快捷启动
pnpm setup:check      # 环境检查（Node/Docker/Python/端口）
pnpm setup            # 一键初始化
pnpm dev:all          # 并行启动全部服务

# 分服务启动
pnpm dev:web          # Web 前端
pnpm dev:api          # Node.js API
pnpm dev:sleep        # Python 睡眠分析
pnpm dev:mobile       # Expo 移动端

# 数据库
pnpm db:up            # 启动 PostgreSQL
pnpm db:down          # 停止 PostgreSQL
pnpm db:init          # 迁移 + 种子
pnpm db:reset         # 重建数据库
pnpm db:studio        # Prisma 可视化

# 代码质量
pnpm typecheck        # 全栈 TypeScript 检查
pnpm lint             # 全栈 ESLint
pnpm build            # 全栈构建
```

---

## License

MIT
