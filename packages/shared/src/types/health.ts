// ============================================================
// 性别枚举
// ============================================================
export enum Gender {
  Male = "male",
  Female = "female",
  Other = "other",
}

// ============================================================
// 运动类型枚举
// ============================================================
export enum WorkoutType {
  Running = "running",
  Cycling = "cycling",
  Swimming = "swimming",
  Walking = "walking",
  Yoga = "yoga",
  Strength = "strength",
  HIIT = "hiit",
  Pilates = "pilates",
  Dance = "dance",
  Other = "other",
}

// ============================================================
// 餐食类型枚举
// ============================================================
export enum MealType {
  Breakfast = "breakfast",
  Lunch = "lunch",
  Dinner = "dinner",
  Snack = "snack",
}

// ============================================================
// 睡眠质量枚举
// ============================================================
export enum SleepQuality {
  Poor = "poor",
  Fair = "fair",
  Good = "good",
  Excellent = "excellent",
}

// ============================================================
// 用户档案
// ============================================================
export interface UserProfile {
  /** 用户唯一标识 */
  id: string;
  /** 登录邮箱 */
  email?: string;
  /** 显示名称 */
  name: string;
  /** 年龄 */
  age: number;
  /** 身高（厘米） */
  height: number;
  /** 体重（千克） */
  weight: number;
  /** 性别 */
  gender: Gender;
  /** 每日卡路里目标 (kcal) */
  dailyCalorieGoal?: number;
  /** 每日蛋白质目标 (g) */
  dailyProteinGoal?: number;
  /** 每日碳水目标 (g) */
  dailyCarbsGoal?: number;
  /** 每日脂肪目标 (g) */
  dailyFatGoal?: number;
  /** 每周运动次数目标 */
  weeklyWorkoutGoal?: number;
  /** 每日睡眠时长目标 (小时) */
  dailySleepGoalHours?: number;
}

// ============================================================
// 运动记录
// ============================================================
export interface WorkoutRecord {
  /** 记录唯一标识 */
  id: string;
  /** 所属用户 ID */
  userId: string;
  /** 运动类型 */
  type: WorkoutType;
  /** 运动时长（分钟） */
  duration: number;
  /** 消耗卡路里（千卡） */
  calories: number;
  /** 记录时间戳 */
  timestamp: string;
}

// ============================================================
// 饮食记录
// ============================================================
export interface DietRecord {
  /** 记录唯一标识 */
  id: string;
  /** 所属用户 ID */
  userId: string;
  /** 食物名称 */
  foodName: string;
  /** 卡路里（千卡） */
  calories: number;
  /** 蛋白质（克） */
  protein: number;
  /** 碳水化合物（克） */
  carbs: number;
  /** 脂肪（克） */
  fat: number;
  /** 餐食类型 */
  mealType: MealType;
  /** 记录时间戳 */
  timestamp: string;
}

// ============================================================
// 睡眠记录
// ============================================================
export interface SleepRecord {
  /** 记录唯一标识 */
  id: string;
  /** 所属用户 ID */
  userId: string;
  /** 入睡时间 */
  startTime: string;
  /** 醒来时间 */
  endTime: string;
  /** 睡眠质量 */
  quality: SleepQuality;
  /** 深度睡眠时长（分钟） */
  deepSleepMinutes: number;
  /** REM 睡眠时长（分钟） */
  remMinutes: number;
}

// ============================================================
// API 请求 / 响应辅助类型
// ============================================================

/** 分页参数 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/** 通用 API 响应 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ============================================================
// 创建 / 更新用的 DTO 类型（去掉服务端生成的字段）
// ============================================================

export type CreateUserProfile = Omit<UserProfile, "id">;
export type UpdateUserProfile = Partial<Omit<UserProfile, "id">>;

export type CreateWorkoutRecord = Omit<WorkoutRecord, "id">;
export type UpdateWorkoutRecord = Partial<Omit<WorkoutRecord, "id" | "userId">>;

export type CreateDietRecord = Omit<DietRecord, "id">;
export type UpdateDietRecord = Partial<Omit<DietRecord, "id" | "userId">>;

export type CreateSleepRecord = Omit<SleepRecord, "id">;
export type UpdateSleepRecord = Partial<Omit<SleepRecord, "id" | "userId">>;

// ============================================================
// 认证相关类型（P1）
// ============================================================

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  age: number;
  height: number;
  weight: number;
  gender: Gender;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  profile: UserProfile;
}

// ============================================================
// 目标更新类型（P6）
// ============================================================

export interface UpdateUserGoals {
  dailyCalorieGoal?: number | null;
  dailyProteinGoal?: number | null;
  dailyCarbsGoal?: number | null;
  dailyFatGoal?: number | null;
  weeklyWorkoutGoal?: number | null;
  dailySleepGoalHours?: number | null;
}
