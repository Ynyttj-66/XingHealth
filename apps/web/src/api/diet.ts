// XingHealth Web — 饮食记录 API

import { apiGet, apiPost, apiDelete } from "./client";
import type { DietRecord, CreateDietRecord } from "@xing-health/shared";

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

export async function fetchDietByDate(
  date: string,
): Promise<DietDateResponse> {
  return apiGet<DietDateResponse>("/diet", { date });
}

export async function createDiet(
  data: Omit<CreateDietRecord, "userId">,
): Promise<DietRecord> {
  return apiPost<DietRecord>("/diet", data);
}

export async function deleteDiet(id: string): Promise<void> {
  await apiDelete<null>(`/diet/${id}`);
}
