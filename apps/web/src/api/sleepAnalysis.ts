// XingHealth Web — 睡眠分析 API（代理到 Python 微服务）

import { apiPost } from "./client";

// ============================================================
// 请求类型
// ============================================================

export interface SleepAnalysisInput {
  bed_time: string;   // ISO datetime
  wake_time: string;  // ISO datetime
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

// ============================================================
// API 方法
// ============================================================

export async function analyzeSleep(
  input: SleepAnalysisInput,
): Promise<SleepAnalysisResult> {
  return apiPost<SleepAnalysisResult>("/sleep/analyze", input);
}

export async function analyzeSleepTrend(
  records: SleepAnalysisInput[],
): Promise<TrendAnalysisResult> {
  return apiPost<TrendAnalysisResult>("/sleep/trend", { records });
}
