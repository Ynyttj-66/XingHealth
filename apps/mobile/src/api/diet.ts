// XingHealth Mobile — 饮食记录 API

import { apiGet, apiPost, apiDelete } from "./client";
import type {
  DietRecord,
  CreateDietRecord,
} from "@xing-health/shared";

// ============================================================
// 响应类型
// ============================================================

export interface DailyNutritionTotals {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface DietDateResponse {
  records: DietRecord[];
  totals: DailyNutritionTotals;
}

// ============================================================
// API 方法
// ============================================================

/** 查询某天饮食记录 + 当日营养汇总 */
export async function fetchDietByDate(
  date: string,
): Promise<DietDateResponse> {
  return apiGet<DietDateResponse>("/diet", { date });
}

/** 新增饮食记录 */
export async function createDietRecord(
  data: Omit<CreateDietRecord, "userId">,
): Promise<DietRecord> {
  return apiPost<DietRecord>("/diet", data);
}

/** 删除饮食记录 */
export async function deleteDietRecord(id: string): Promise<void> {
  await apiDelete<null>(`/diet/${id}`);
}
