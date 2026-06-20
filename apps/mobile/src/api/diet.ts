// XingHealth Mobile — 饮食记录 API

import { apiRequest } from "./client";
import type {
  DietRecord,
  CreateDietRecord,
  ApiResponse,
} from "@xing-health/shared";

// ============================================================
// 请求参数
// ============================================================

export interface FetchDietParams {
  userId: string;
  /** ISO 日期，例 "2026-06-20" */
  date: string;
}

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

/**
 * 查询某天饮食记录 + 当日营养汇总
 * GET /api/diet?userId=xxx&date=2026-06-20
 */
export async function fetchDietByDate(
  params: FetchDietParams,
): Promise<DietDateResponse> {
  const response = await apiRequest<ApiResponse<DietDateResponse>>({
    method: "GET",
    path: "/diet",
    params: {
      userId: params.userId,
      date: params.date,
    },
  });

  if (!response.success || !response.data) {
    throw new Error(response.error ?? "获取饮食记录失败");
  }

  return response.data;
}

/**
 * 新增饮食记录
 * POST /api/diet
 */
export async function createDietRecord(
  data: CreateDietRecord,
): Promise<DietRecord> {
  const response = await apiRequest<ApiResponse<DietRecord>>({
    method: "POST",
    path: "/diet",
    body: data,
  });

  if (!response.success || !response.data) {
    throw new Error(response.error ?? "保存饮食记录失败");
  }

  return response.data;
}

/**
 * 删除饮食记录
 * DELETE /api/diet/:id
 */
export async function deleteDietRecord(id: string): Promise<void> {
  const response = await apiRequest<ApiResponse<null>>({
    method: "DELETE",
    path: `/diet/${id}`,
  });

  if (!response.success) {
    throw new Error(response.error ?? "删除饮食记录失败");
  }
}
