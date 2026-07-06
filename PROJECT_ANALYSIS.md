# XingHealth 项目完成度分析报告

> 检查时间：2026-07-06  
> 项目路径：`C:\Users\29660\Desktop\Agent\XingHealth`

---

## 一、项目概览

XingHealth 是一个跨平台健康追踪应用，采用 pnpm Monorepo + Turborepo 架构，包含 Web 端、移动端、Node.js API、Python 睡眠分析微服务四个子项目，外加一个共享类型包。

| 模块 | 技术栈 | 端口 | 源文件数 |
|------|--------|------|----------|
| `apps/web` | Vite + React 18 + TailwindCSS + Zustand | 5173 | ~20 |
| `apps/mobile` | Expo SDK 50 + React Native 0.73 + NativeBase | 8081 | ~12 |
| `services/api` | Fastify + Prisma + PostgreSQL + JWT | 3001 | ~10 |
| `services/sleep-analysis` | FastAPI + Pydantic + numpy | 3002 | ~6 |
| `packages/shared` | TypeScript 严格模式 | — | ~4 |

---

## 二、各模块完成度评估

### 2.1 后端 API（services/api）— 完成度 90%

| 功能 | 状态 | 说明 |
|------|------|------|
| Fastify 服务工厂 | ✅ 完成 | server.ts/index.ts 结构清晰，JWT 鉴权装饰器、CORS、优雅关闭 |
| Prisma Schema | ✅ 完成 | 4 张表（UserProfile/WorkoutRecord/DietRecord/SleepRecord），索引设计合理 |
| 认证路由 auth.ts | ✅ 完成 | 注册/登录，bcryptjs 哈希，JWT 7天有效期，输入校验完整 |
| 用户档案 CRUD | ✅ 完成 | GET/POST/PUT /profile，JWT 鉴权 |
| 运动记录 CRUD | ✅ 完成 | GET(分页)/POST/DELETE /workouts |
| 饮食记录 CRUD | ✅ 完成 | GET(按日期)/POST/DELETE /diet，含当日营养汇总 |
| 睡眠记录 CRUD | ✅ 完成 | GET(分页)/POST/DELETE /sleeps |
| 仪表盘聚合 | ✅ 完成 | GET /health/dashboard，并行查询 + passwordHash 过滤 |
| 食物搜索代理 | ✅ 完成 | GET /food/search，代理 Open Food Facts API |
| 睡眠分析代理 | ✅ 完成 | POST /sleep/analyze + /sleep/trend，转发 Python 服务 |
| 种子数据 | ✅ 完成 | 3 用户 × 30 天，含运动/饮食/睡眠，确定性伪随机 |
| **测试** | ❌ 缺失 | 无单元测试、无集成测试 |
| **输入校验** | ⚠️ 不足 | 路由层仅手动校验，未使用 Zod/Fastify schema 验证 |
| **速率限制** | ❌ 缺失 | 无 @fastify/rate-limit |
| **API 文档** | ❌ 缺失 | README 提到 Swagger 但实际未集成 @fastify/swagger |

### 2.2 Python 睡眠分析（services/sleep-analysis）— 完成度 85%

| 功能 | 状态 | 说明 |
|------|------|------|
| FastAPI 入口 | ✅ 完成 | CORS、全局异常处理、lifespan、健康检查 |
| Pydantic 模型 | ✅ 完成 | 严格校验，model_validator 校验时间顺序和时长上限 |
| 睡眠阶段推断 | ✅ 完成 | 无传感器版本，基于时间比例规则（前25%入睡/中50%深睡REM/后25%浅睡REM） |
| 趋势分析 | ✅ 完成 | 平均指标、最佳/最差日期、规律性评分（就寝标准差）、3条改善建议 |
| **测试** | ❌ 缺失 | 无 pytest 测试 |
| **数据源** | ⚠️ 模拟 | 7天柱状图数据用 `Math.sin` 生成，非真实数据 |

### 2.3 Web 前端（apps/web）— 完成度 80%

| 功能 | 状态 | 说明 |
|------|------|------|
| 路由 + AuthGuard | ✅ 完成 | 公开路由(Login/Register) + 受保护路由，BrowserRouter |
| 布局组件 | ✅ 完成 | 响应式双导航（侧边栏 + 移动端底部导航） |
| 登录/注册页 | ✅ 完成 | 表单验证 + loading 状态 + 错误提示 |
| Dashboard | ✅ 完成 | 统计卡片、目标进度条、快捷入口、最近记录列表 |
| 运动页 | ✅ 完成 | 运动记录表单 + 历史列表 |
| 饮食页 | ✅ 完成 | 四餐分区 + 营养进度条 + 食物搜索弹窗 |
| 睡眠页 | ✅ 完成 | 睡眠记录表单 + 列表展示 |
| Profile 页 | ✅ 完成 | 用户信息编辑 |
| Zustand Store | ✅ 完成 | authStore + healthStore，含 dashboard 数据聚合 |
| API 客户端 | ✅ 完成 | JWT 鉴权 + 401 自动清除 token |
| **睡眠分析集成** | ⚠️ 部分 | sleepAnalysis.ts API 已写，但 Sleep.tsx 页面未调用分析功能 |
| **图表** | ❌ 缺失 | 安装了 recharts 依赖但从未使用，Web 端无任何图表 |
| **测试** | ❌ 缺失 | 无测试 |

### 2.4 移动端（apps/mobile）— 完成度 65%

| 功能 | 状态 | 说明 |
|------|------|------|
| Bottom Tab 导航 | ✅ 完成 | 5 个 Tab（首页/运动/饮食/睡眠/我的） |
| DashboardScreen | ⚠️ 静态 | 仅展示快捷入口和占位文案，无数据获取 |
| WorkoutScreen | ✅ 完成 | 运动类型选择 + 计时器 + 卡路里录入 |
| WorkoutHistoryScreen | ✅ 完成 | 按日期分组 + 下拉刷新 + 左滑删除 |
| DietScreen | ✅ 完成 | 四餐分区 + 食物搜索 + 份量换算 |
| SleepScreen | ✅ 完成 | TimeWheel 时间轮盘 + 质量选择 + 分析结果展示 |
| SleepAnalysisScreen | ✅ 完成 | SVG 手绘柱状图 + 折线图 + 评分圆环 + 改善建议 |
| ProfileScreen | ✅ 完成 | 用户信息展示 |
| Zustand Stores | ✅ 完成 | workoutStore + dietStore + sleepStore |
| **认证** | ❌ 缺失 | 无登录/注册页面，API client 硬编码 `https://api.healthapp.com` |
| **导航集成** | ❌ 问题 | SleepAnalysisScreen 和 WorkoutHistoryScreen 已写但**未在 App.tsx 中注册导航** |
| **BASE_URL** | ❌ 问题 | 硬编码为 `https://api.healthapp.com`，非本地开发地址 |
| **测试** | ❌ 缺失 | 无测试 |

### 2.5 共享包（packages/shared）— 完成度 75%

| 功能 | 状态 | 说明 |
|------|------|------|
| 类型定义 health.ts | ✅ 完成 | 4 个枚举 + 4 个实体接口 + DTO + 认证类型 + API 响应类型 |
| 营养常量 nutrition.ts | ✅ 完成 | 默认营养目标 + MET 值 + 卡路里估算函数 |
| createApiClient | ⚠️ 未使用 | 已实现但 Web/Mobile 均未引用，各自重写了 API 客户端 |
| **导出完整性** | ✅ 完成 | index.ts 统一导出 |

---

## 三、冗余文件与问题清单

### 3.1 确认的冗余文件

| 文件/依赖 | 问题 | 建议 |
|-----------|------|------|
| `packages/shared/src/api/createApiClient.ts` | 已实现但 Web 和 Mobile 各自重写了 API 客户端，此文件**从未被 import** | **删除**，或重构 Web/Mobile 统一使用 |
| `apps/web/src/lib/calorieEstimator.ts` | 已实现但**从未被 import** | **删除**，或集成到运动记录页面 |
| `apps/web/src/hooks/useTimer.ts` | 已实现但**从未被 import** | **删除**，或集成到 Web 运动页 |
| `@supabase/supabase-js` 依赖 | Web 和 Mobile 的 package.json 均声明了此依赖，但**源码中零引用** | **从 package.json 移除** |
| `recharts` 依赖 | Web package.json 声明了 `recharts: ^2.10.3`，但**源码中零引用** | **从 package.json 移除**，或补充 Web 端图表 |
| `apps/mobile/src/screens/SleepAnalysisScreen.tsx` | 完整实现但**未在 App.tsx 导航中注册** | 注册为 Sleep Tab 的子页面或独立路由 |
| `apps/mobile/src/screens/WorkoutHistoryScreen.tsx` | 完整实现但**未在 App.tsx 导航中注册** | 注册为 Workout Tab 的子页面或独立路由 |
| `apps/web/src/api/sleepAnalysis.ts` | API 封装已写但 Sleep.tsx 页面未调用 | 集成到 Web Sleep 页面，或暂时移除 |
| `services/api/.env` | 含明文 `JWT_SECRET="dev-secret-change-me"`，且**已被 git 追踪**（.gitignore 中 `.env` 规则未生效于已提交文件） | 从 git 历史中移除，仅保留 `.env.example` |
| `apps/mobile/.expo/` 目录 | Expo 缓存目录，含 metro externals 等生成文件 | 确认 `.gitignore` 已忽略（已有规则但目录可能已被追踪） |
| `packages/shared/dist/` 目录 | 构建产物存在于仓库中 | 确认 `.gitignore` 已忽略（已有规则） |
| `*.tsbuildinfo` 文件 | TypeScript 增量构建缓存 | 已在 `.gitignore` 中，但检查是否已被追踪 |
| `create-shortcut.bat` | Windows 快捷方式创建脚本 | 功能性脚本，非冗余，但仅 Windows 可用 |

### 3.2 代码质量问题

| 问题 | 位置 | 严重程度 |
|------|------|----------|
| `as unknown as` 类型断言滥用 | health.ts 路由中多处 `profile as unknown as UserProfile` | 中 — Prisma 返回类型与共享类型不完全匹配，应统一 |
| 移动端 BASE_URL 硬编码 | `apps/mobile/src/api/client.ts` 第 7 行 | 高 — 应使用环境变量或 expo-constants |
| 移动端 sleepAnalysis 直连 Python 服务 | `apps/mobile/src/api/sleepAnalysis.ts` 绕过 Node API 代理 | 中 — 应统一走 Node API 代理 |
| Dashboard 数据未按日期过滤 | Dashboard.tsx 在前端过滤今日数据，但 dashboard API 返回的是最近10条 | 中 — 后端应支持日期筛选 |
| Web 端 AuthGuard restoreSession 逻辑 | 仅检查 token 存在即认为已认证，未验证 token 有效性 | 中 — 应调用 /profile 验证 |
| Seed 脚本日期硬编码 | `seed.ts` 第 113 行 `new Date("2026-06-20T00:00:00")` | 低 — 应使用 `new Date()` 动态生成 |

---

## 四、后续调整方向建议

### P0 — 必须修复（阻断核心功能）

1. **移动端导航注册缺失页面**
   - `SleepAnalysisScreen` 和 `WorkoutHistoryScreen` 需要注册到导航中
   - 建议在 Sleep Tab 内增加"趋势分析"按钮 → 跳转 SleepAnalysisScreen
   - 建议在 Workout Tab 内增加"历史记录"按钮 → 跳转 WorkoutHistoryScreen

2. **移动端 BASE_URL 修正**
   - `apps/mobile/src/api/client.ts` 的 `BASE_URL` 从 `https://api.healthapp.com` 改为 `http://localhost:3001/api`（开发环境）
   - 使用 `expo-constants` 读取环境变量：`Constants.expoConfig?.extra?.apiUrl`

3. **移动端认证流程缺失**
   - 补充登录/注册页面
   - App.tsx 增加认证状态判断：未登录 → 显示登录页，已登录 → 显示 Tab 导航

4. **`.env` 文件从 git 中移除**
   - 执行 `git rm --cached services/api/.env`
   - 确认 `.gitignore` 规则生效

### P1 — 应该修复（影响代码质量）

5. **清理未使用的依赖**
   - 从 `apps/web/package.json` 移除 `@supabase/supabase-js`、`recharts`
   - 从 `apps/mobile/package.json` 移除 `@supabase/supabase-js`
   - 执行 `pnpm install` 重新锁定依赖

6. **清理未使用的源文件**
   - 决定 `createApiClient.ts` / `calorieEstimator.ts` / `useTimer.ts` 的去留
   - 如果保留，需集成到实际页面中；如果不需要，直接删除

7. **Web 端补充睡眠分析功能**
   - `sleepAnalysis.ts` 已封装好 API，但 `Sleep.tsx` 未调用
   - 建议在 Sleep 页面增加"睡眠分析"标签页，展示阶段推断和趋势图表

8. **后端输入校验升级**
   - 使用 Fastify 的 schema validation（JSON Schema）或集成 Zod
   - 替换当前的手动 `if (!body.xxx)` 校验

9. **集成 Swagger API 文档**
   - README 中提到 `http://localhost:3002/docs` 但实际未集成
   - 安装 `@fastify/swagger` + `@fastify/swagger-ui`，或在 Python 服务中确认 FastAPI 自带 `/docs`

### P2 — 建议改进（提升完成度）

10. **补充测试**
    - 后端：使用 Vitest 或 Jest，覆盖 auth、health、diet 路由
    - Python：使用 pytest，覆盖 sleep_calculator、trend_analyzer
    - 前端：使用 React Testing Library，覆盖关键页面渲染

11. **Web 端图表可视化**
    - Dashboard 页面可增加 7 天运动/饮食/睡眠趋势图
    - 可使用 recharts（已安装但未用）或轻量级 SVG 手绘

12. **移动端 Dashboard 接入真实数据**
    - 当前 `DashboardScreen.tsx` 仅为静态占位
    - 应调用 `/health/dashboard` API 展示今日统计

13. **统一 API 客户端架构**
    - 要么删除 `packages/shared/src/api/createApiClient.ts`
    - 要么重构 Web/Mobile 统一使用共享客户端，消除三份重复代码

14. **安全加固**
    - JWT_SECRET 使用强随机值（生产环境）
    - 添加 `@fastify/rate-limit` 防止暴力破解
    - 移动端 sleepAnalysis 应走 Node API 代理而非直连 Python 服务

15. **CI/CD 流水线**
    - 添加 GitHub Actions：lint + typecheck + test + build
    - 添加 Docker 部署配置（目前 docker-compose 仅含 PostgreSQL）

---

## 五、总体完成度评分

| 维度 | 评分 | 说明 |
|------|------|------|
| 架构设计 | ★★★★★ | Monorepo 结构清晰，分层合理 |
| 后端完成度 | ★★★★☆ | CRUD + 认证完整，缺测试和文档 |
| Python 服务 | ★★★★☆ | 算法实现完整，缺测试 |
| Web 前端 | ★★★☆☆ | 核心页面完成，图表/分析功能缺失 |
| 移动端 | ★★★☆☆ | 屏幕组件完整但导航注册和认证缺失 |
| 共享层 | ★★★☆☆ | 类型完整，但 createApiClient 未被使用 |
| 工程化 | ★★★★☆ | turbo/pnpm/docker 配置完善，脚本齐全 |
| 测试覆盖 | ★☆☆☆☆ | 基本无测试 |
| **综合** | **★★★½☆** | **约 75-80%，核心功能可用，需补测试和移动端收尾** |

---

*报告生成：2026-07-06*
