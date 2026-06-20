// XingHealth Mobile — 睡眠记录 Zustand Store

import { create } from "zustand";
import type { SleepRecordInput, TrendAnalysisResult } from "../api/sleepAnalysis";
import { analyzeSleepTrend } from "../api/sleepAnalysis";

// ============================================================
// Store 类型
// ============================================================

export interface SleepState {
  /** 历史睡眠记录 */
  history: SleepRecordInput[];
  /** 趋势分析结果 */
  trend: TrendAnalysisResult | null;
  /** 加载中 */
  isLoading: boolean;
  /** 错误信息 */
  error: string | null;

  /** 加载趋势分析 */
  fetchTrend: (records: SleepRecordInput[]) => Promise<void>;
  /** 添加睡眠记录到历史 */
  addRecord: (record: SleepRecordInput) => void;
  /** 清除错误 */
  clearError: () => void;
}

// ============================================================
// Store 实现
// ============================================================

export const useSleepStore = create<SleepState>((set, get) => ({
  history: [],
  trend: null,
  isLoading: false,
  error: null,

  fetchTrend: async (records: SleepRecordInput[]) => {
    const data = records.length > 0 ? records : get().history;
    if (data.length === 0) {
      set({ trend: null, isLoading: false });
      return;
    }
    set({ isLoading: true, error: null });
    try {
      const result = await analyzeSleepTrend(data);
      set({ trend: result, isLoading: false });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "趋势分析失败";
      set({ error: msg, isLoading: false });
    }
  },

  addRecord: (record: SleepRecordInput) => {
    set((state) => ({ history: [record, ...state.history] }));
  },

  clearError: () => set({ error: null }),
}));
