// XingHealth Web — 仪表盘 API

import { apiGet } from "./client";
import type { WorkoutRecord, DietRecord, SleepRecord, UserProfile } from "@xing-health/shared";

export interface DashboardData {
  profile: UserProfile | null;
  recentWorkouts: WorkoutRecord[];
  recentDiets: DietRecord[];
  recentSleeps: SleepRecord[];
}

export async function fetchDashboard(): Promise<DashboardData> {
  return apiGet<DashboardData>("/health/dashboard");
}
