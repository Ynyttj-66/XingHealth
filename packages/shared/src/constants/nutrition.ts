// XingHealth — 共享营养与运动常量

// ============================================================
// 每日营养目标默认值
// ============================================================

export interface DailyNutritionGoals {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export const DEFAULT_NUTRITION_GOALS: DailyNutritionGoals = {
  totalCalories: 2000,
  totalProtein: 60,
  totalCarbs: 250,
  totalFat: 65,
};

// ============================================================
// 运动 MET 值（代谢当量）
// ============================================================

export const MET_VALUES: Record<string, number> = {
  running: 9.8,
  cycling: 7.5,
  swimming: 8.0,
  walking: 3.8,
  yoga: 3.0,
  strength: 6.0,
  hiit: 10.0,
  pilates: 3.5,
  dance: 5.0,
  other: 5.0,
};

// ============================================================
// 卡路里估算
// ============================================================

/**
 * 根据 MET 值、体重和时长估算消耗卡路里
 * @param met - 代谢当量
 * @param weightKg - 体重（千克）
 * @param durationMinutes - 运动时长（分钟）
 */
export function estimateCalories(
  met: number,
  weightKg: number,
  durationMinutes: number,
): number {
  const hours = durationMinutes / 60;
  return Math.round(met * weightKg * hours);
}
