// XingHealth Mobile — 运动记录 Zustand Store

import { create } from "zustand";
import type { WorkoutRecord, CreateWorkoutRecord } from "@xing-health/shared";
import {
  fetchWorkouts as apiFetchWorkouts,
  createWorkout as apiCreateWorkout,
  deleteWorkout as apiDeleteWorkout,
  type FetchWorkoutsParams,
} from "../api/workout";

// ============================================================
// Store 类型
// ============================================================

export interface WorkoutState {
  /** 运动记录列表 */
  records: WorkoutRecord[];
  /** 加载中 */
  isLoading: boolean;
  /** 错误信息 */
  error: string | null;

  /** 获取运动记录 */
  fetchRecords: (params: FetchWorkoutsParams) => Promise<void>;
  /** 新增运动记录 */
  addRecord: (data: CreateWorkoutRecord) => Promise<void>;
  /** 删除运动记录 */
  deleteRecord: (id: string) => Promise<void>;
  /** 清除错误 */
  clearError: () => void;
}

// ============================================================
// Store 实现
// ============================================================

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  records: [],
  isLoading: false,
  error: null,

  // ----------------------------------------------------------
  // 获取记录
  // ----------------------------------------------------------
  fetchRecords: async (params: FetchWorkoutsParams): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiFetchWorkouts(params);
      set({ records: result.data, isLoading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "获取运动记录失败";
      set({ error: message, isLoading: false });
    }
  },

  // ----------------------------------------------------------
  // 新增记录
  // ----------------------------------------------------------
  addRecord: async (data: CreateWorkoutRecord): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      const newRecord = await apiCreateWorkout(data);
      set((state) => ({
        records: [newRecord, ...state.records],
        isLoading: false,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "保存运动记录失败";
      set({ error: message, isLoading: false });
      throw err; // 向上抛出以便 UI 层处理
    }
  },

  // ----------------------------------------------------------
  // 删除记录
  // ----------------------------------------------------------
  deleteRecord: async (id: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await apiDeleteWorkout(id);
      set((state) => ({
        records: state.records.filter((r) => r.id !== id),
        isLoading: false,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "删除运动记录失败";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  // ----------------------------------------------------------
  // 清除错误
  // ----------------------------------------------------------
  clearError: (): void => {
    set({ error: null });
  },
}));
