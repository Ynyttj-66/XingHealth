// XingHealth Web — 卡路里估算（基于 MET 代谢当量）

// ============================================================
// MET 值映射（每种运动类型的代谢当量）
// ============================================================

const MET_VALUES: Record<string, number> = {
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
// 估算函数
// ============================================================

/**
 * 根据运动类型、时长和体重估算消耗卡路里
 *
 * 公式: MET × 体重(kg) × 时长(小时)
 *
 * @param workoutType - 运动类型（WorkoutType 枚举值）
 * @param durationMinutes - 运动时长（分钟）
 * @param weightKg - 用户体重（千克）
 * @returns 估算消耗卡路里（四舍五入取整）
 */
export function estimateCalories(
  workoutType: string,
  durationMinutes: number,
  weightKg: number,
): number {
  const met = MET_VALUES[workoutType] ?? 5.0;
  const hours = durationMinutes / 60;
  const raw = met * weightKg * hours;
  return Math.round(raw);
}

/**
 * 获取运动类型的 MET 值
 */
export function getMET(workoutType: string): number {
  return MET_VALUES[workoutType] ?? 5.0;
}
