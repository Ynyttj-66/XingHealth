// XingHealth API — 饮食记录 Zod 校验 Schema

import { z } from "zod";
import { MealType } from "@xing-health/shared";

/** 创建饮食记录请求校验 */
export const createDietSchema = z.object({
  foodName: z.string().min(1, "食物名称不能为空").max(200, "食物名称不能超过 200 个字符"),
  calories: z.number().min(0, "卡路里不能为负数").max(10000, "卡路里数值异常"),
  protein: z.number().min(0).max(1000).default(0),
  carbs: z.number().min(0).max(1000).default(0),
  fat: z.number().min(0).max(1000).default(0),
  mealType: z.nativeEnum(MealType, {
    errorMap: () => ({ message: "请选择有效的餐食类型" }),
  }),
  timestamp: z.string().datetime().optional(),
});

export type CreateDietInput = z.infer<typeof createDietSchema>;

/** 饮食记录查询参数校验 */
export const dietQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD"),
});

export type DietQueryInput = z.infer<typeof dietQuerySchema>;
