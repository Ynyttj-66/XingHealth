// XingHealth API — 健康数据 Zod 校验 Schema

import { z } from "zod";
import { Gender, WorkoutType, SleepQuality } from "@xing-health/shared";

/** 创建/更新用户档案请求校验 */
export const createProfileSchema = z.object({
  name: z.string().min(1, "姓名不能为空").max(50),
  age: z.number().int().min(1).max(150),
  height: z.number().min(50).max(300),
  weight: z.number().min(20).max(500),
  gender: z.nativeEnum(Gender),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  age: z.number().int().min(1).max(150).optional(),
  height: z.number().min(50).max(300).optional(),
  weight: z.number().min(20).max(500).optional(),
  gender: z.nativeEnum(Gender).optional(),
  dailyCalorieGoal: z.number().min(0).nullable().optional(),
  dailyProteinGoal: z.number().min(0).nullable().optional(),
  dailyCarbsGoal: z.number().min(0).nullable().optional(),
  dailyFatGoal: z.number().min(0).nullable().optional(),
  weeklyWorkoutGoal: z.number().int().min(0).nullable().optional(),
  dailySleepGoalHours: z.number().min(0).nullable().optional(),
});

/** 创建运动记录请求校验 */
export const createWorkoutSchema = z.object({
  type: z.nativeEnum(WorkoutType, {
    errorMap: () => ({ message: "请选择有效的运动类型" }),
  }),
  duration: z.number().min(0, "运动时长不能为负数").max(1440, "运动时长不能超过 24 小时"),
  calories: z.number().min(0).default(0),
  timestamp: z.string().datetime().optional(),
});

/** 创建睡眠记录请求校验 */
export const createSleepSchema = z.object({
  startTime: z.string().datetime("入睡时间格式无效"),
  endTime: z.string().datetime("醒来时间格式无效"),
  quality: z.nativeEnum(SleepQuality, {
    errorMap: () => ({ message: "请选择有效的睡眠质量" }),
  }),
  deepSleepMinutes: z.number().int().min(0).max(1440).default(0),
  remMinutes: z.number().int().min(0).max(1440).default(0),
});

/** 分页查询参数校验 */
export const paginationQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .optional(),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
export type CreateSleepInput = z.infer<typeof createSleepSchema>;
