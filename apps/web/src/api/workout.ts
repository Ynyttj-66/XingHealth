// XingHealth Web — 运动记录 API

import { apiGet, apiPost, apiDelete } from "./client";
import type {
  WorkoutRecord,
  CreateWorkoutRecord,
  PaginatedResponse,
} from "@xing-health/shared";

export async function fetchWorkouts(
  page = 1,
  limit = 20,
): Promise<PaginatedResponse<WorkoutRecord>> {
  return apiGet<PaginatedResponse<WorkoutRecord>>("/workouts", {
    page: String(page),
    limit: String(limit),
  });
}

export async function createWorkout(
  data: Omit<CreateWorkoutRecord, "userId">,
): Promise<WorkoutRecord> {
  return apiPost<WorkoutRecord>("/workouts", data);
}

export async function deleteWorkout(id: string): Promise<void> {
  await apiDelete<null>(`/workouts/${id}`);
}
