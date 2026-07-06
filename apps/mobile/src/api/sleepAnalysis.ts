// XingHealth Mobile — 睡眠分析 API 客户端
// 调用 Python 睡眠分析微服务 (端口 3002)

import Constants from "expo-constants";

// ============================================================
// 配置
// ============================================================

const SLEEP_SERVICE_BASE: string =
  (Constants.expoConfig?.extra?.sleepServiceUrl as string | undefined) ??
  "http://localhost:3002";

// ============================================================
// 请求类型
// ============================================================

export interface SleepRecordInput {
  bed_time: string;   // ISO 8601
  wake_time: string;  // ISO 8601
  quality: number;    // 1-5
}

export interface SleepStageOutput {
  name: string;
  start_minute: number;
  duration_minutes: number;
  percentage: number;
}

export interface SleepAnalysisResult {
  total_sleep_minutes: number;
  time_in_bed_minutes: number;
  sleep_efficiency: number;
  sleep_onset_latency_minutes: number;
  stages: SleepStageOutput[];
  quality: number;
}

export interface TrendAnalysisResult {
  avg_sleep_hours: number;
  avg_sleep_efficiency: number;
  avg_quality: number;
  best_sleep_date: string;
  best_sleep_hours: number;
  worst_sleep_date: string;
  worst_sleep_hours: number;
  regularity_score: number;
  bedtime_std_dev_hours: number;
  suggestions: string[];
}

interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}

// ============================================================
// API 方法
// ============================================================

/** POST /api/sleep/analyze — 单次睡眠分析 */
export async function analyzeSleep(
  input: SleepRecordInput,
): Promise<SleepAnalysisResult> {
  const url = `${SLEEP_SERVICE_BASE}/api/sleep/analyze`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json: ApiResponse<SleepAnalysisResult> = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || "睡眠分析请求失败");
  }
  return json.data;
}

/** POST /api/sleep/trend — 30 天趋势分析 */
export async function analyzeSleepTrend(
  records: SleepRecordInput[],
): Promise<TrendAnalysisResult> {
  const url = `${SLEEP_SERVICE_BASE}/api/sleep/trend`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ records }),
  });
  const json: ApiResponse<TrendAnalysisResult> = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || "趋势分析请求失败");
  }
  return json.data;
}
