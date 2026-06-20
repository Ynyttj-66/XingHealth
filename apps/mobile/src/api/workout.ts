// XingHealth Mobile — 运动记录 API

import { apiRequest } from "./client";
import type {
  WorkoutRecord,
  CreateWorkoutRecord,
  ApiResponse,
  PaginatedResponse,
} from "@xing-health/shared";

// ============================================================
// 请求参数类型
// ============================================================

export interface FetchWorkoutsParams {
  userId: string;
  /** ISO 日期字符串，例 2026-06-13 */
  startDate?: string;
  /** ISO 日期字符串，例 2026-06-20 */
  endDate?: string;
  page?: number;
  limit?: number;
}

// ============================================================
// API 方法
// ============================================================

/**
 * 查询运动记录（分页 + 日期筛选）
 * GET /workouts?userId=xxx&startDate=xxx&endDate=xxx&page=1&limit=50
 */
export async function fetchWorkouts(
  params: FetchWorkoutsParams,
): Promise<PaginatedResponse<WorkoutRecord>> {
  const queryParams: Record<string, string> = {
    userId: params.userId,
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 50),
  };

  if (params.startDate) {
    queryParams.startDate = params.startDate;
  }
  if (params.endDate) {
    queryParams.endDate = params.endDate;
  }

  const response = await apiRequest<ApiResponse<PaginatedResponse<WorkoutRecord>>>({
    method: "GET",
    path: "/workouts",
    params: queryParams,
  });

  if (!response.success || !response.data) {
    throw new Error(response.error ?? "获取运动记录失败");
  }

  return response.data;
}

/**
 * 新增运动记录
 * POST /workouts — body 为 CreateWorkoutRecord（不含 id / userId）
 */
export async function createWorkout(
  data: CreateWorkoutRecord,
): Promise<WorkoutRecord> {
  const response = await apiRequest<ApiResponse<WorkoutRecord>>({
    method: "POST",
    path: "/workouts",
    body: data,
  });

  if (!response.success || !response.data) {
    throw new Error(response.error ?? "保存运动记录失败");
  }

  return response.data;
}

/**
 * 删除运动记录
 * DELETE /workouts/:id
 */
export async function deleteWorkout(id: string): Promise<void> {
  const response = await apiRequest<ApiResponse<null>>({
    method: "DELETE",
    path: `/workouts/${id}`,
  });

  if (!response.success) {
    throw new Error(response.error ?? "删除运动记录失败");
  }
}
