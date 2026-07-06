// XingHealth Mobile — 运动记录 API

import { apiGet, apiPost, apiDelete } from "./client";
import type {
  WorkoutRecord,
  CreateWorkoutRecord,
  PaginatedResponse,
} from "@xing-health/shared";

// ============================================================
// 请求参数类型
// ============================================================

export interface FetchWorkoutsParams {
  userId: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// ============================================================
// API 方法
// ============================================================

/** 查询运动记录（分页 + 日期筛选） */
export async function fetchWorkouts(
  params: FetchWorkoutsParams,
): Promise<PaginatedResponse<WorkoutRecord>> {
  const queryParams: Record<string, string> = {
    userId: params.userId,
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 50),
  };
  if (params.startDate) queryParams.startDate = params.startDate;
  if (params.endDate) queryParams.endDate = params.endDate;

  return apiGet<PaginatedResponse<WorkoutRecord>>("/workouts", queryParams);
}

/** 新增运动记录 */
export async function createWorkout(
  data: CreateWorkoutRecord,
): Promise<WorkoutRecord> {
  return apiPost<WorkoutRecord>("/workouts", data);
}

/** 删除运动记录 */
export async function deleteWorkout(id: string): Promise<void> {
  await apiDelete<null>(`/workouts/${id}`);
}
