// XingHealth Web — 睡眠记录 API

import { apiGet, apiPost, apiDelete } from "./client";
import type {
  SleepRecord,
  CreateSleepRecord,
  PaginatedResponse,
} from "@xing-health/shared";

export async function fetchSleeps(
  page = 1,
  limit = 20,
): Promise<PaginatedResponse<SleepRecord>> {
  return apiGet<PaginatedResponse<SleepRecord>>("/sleeps", {
    page: String(page),
    limit: String(limit),
  });
}

export async function createSleep(
  data: Omit<CreateSleepRecord, "userId">,
): Promise<SleepRecord> {
  return apiPost<SleepRecord>("/sleeps", data);
}

export async function deleteSleep(id: string): Promise<void> {
  await apiDelete<null>(`/sleeps/${id}`);
}
