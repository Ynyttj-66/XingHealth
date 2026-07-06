// XingHealth Mobile — 饮食记录 Zustand Store

import { create } from "zustand";
import type { DietRecord, CreateDietRecord } from "@xing-health/shared";
import {
  fetchDietByDate,
  createDietRecord,
  deleteDietRecord,
  type DietDateResponse,
  type DailyNutritionTotals,
} from "../api/diet";

// ============================================================
// Store 类型
// ============================================================

export interface DietState {
  /** 当前日期的饮食记录列表 */
  records: DietRecord[];
  /** 当日营养汇总 */
  totals: DailyNutritionTotals;
  /** 加载中 */
  isLoading: boolean;
  /** 错误信息 */
  error: string | null;

  /** 加载某天记录 */
  fetchRecords: (params: { date: string }) => Promise<void>;
  /** 新增饮食记录 */
  addRecord: (data: Omit<CreateDietRecord, "userId">) => Promise<void>;
  /** 删除饮食记录 */
  deleteRecord: (id: string) => Promise<void>;
  /** 清除错误 */
  clearError: () => void;
}

// ============================================================
// 每日营养目标（可从用户设置动态读取）
// ============================================================

export const DEFAULT_NUTRITION_GOALS: DailyNutritionTotals = {
  totalCalories: 2000,
  totalProtein: 60,
  totalCarbs: 250,
  totalFat: 65,
};

// ============================================================
// Store 实现
// ============================================================

export const useDietStore = create<DietState>((set, get) => ({
  records: [],
  totals: { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
  isLoading: false,
  error: null,

  // ----------------------------------------------------------
  // 获取某天记录
  // ----------------------------------------------------------
  fetchRecords: async (params: { date: string }) => {
    set({ isLoading: true, error: null });
    try {
      const result: DietDateResponse = await fetchDietByDate(params.date);
      set({
        records: result.records,
        totals: result.totals,
        isLoading: false,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "获取饮食记录失败";
      set({ error: message, isLoading: false });
    }
  },

  // ----------------------------------------------------------
  // 新增记录（自动重新拉取当日汇总）
  // ----------------------------------------------------------
  addRecord: async (data: Omit<CreateDietRecord, "userId">) => {
    set({ isLoading: true, error: null });
    try {
      const newRecord = await createDietRecord(data);
      // 追加到列表头部
      set((state) => ({
        records: [newRecord, ...state.records],
        // 即时更新汇总
        totals: {
          totalCalories: state.totals.totalCalories + newRecord.calories,
          totalProtein: state.totals.totalProtein + newRecord.protein,
          totalCarbs: state.totals.totalCarbs + newRecord.carbs,
          totalFat: state.totals.totalFat + newRecord.fat,
        },
        isLoading: false,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "保存饮食记录失败";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  // ----------------------------------------------------------
  // 删除记录
  // ----------------------------------------------------------
  deleteRecord: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      // 先找到记录以便更新汇总
      const record = get().records.find((r) => r.id === id);

      await deleteDietRecord(id);

      set((state) => ({
        records: state.records.filter((r) => r.id !== id),
        totals: record
          ? {
              totalCalories: state.totals.totalCalories - record.calories,
              totalProtein: state.totals.totalProtein - record.protein,
              totalCarbs: state.totals.totalCarbs - record.carbs,
              totalFat: state.totals.totalFat - record.fat,
            }
          : state.totals,
        isLoading: false,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "删除饮食记录失败";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  // ----------------------------------------------------------
  // 清除错误
  // ----------------------------------------------------------
  clearError: () => set({ error: null }),
}));
