import { create } from "zustand";
import type {
  UserProfile,
  WorkoutRecord,
  DietRecord,
  SleepRecord,
  CreateWorkoutRecord,
  CreateDietRecord,
  CreateSleepRecord,
} from "@xing-health/shared";
import { apiGet, apiPut } from "../api/client";
import { createWorkout, deleteWorkout } from "../api/workout";
import { createDiet, deleteDiet, type DailyNutritionTotals } from "../api/diet";
import { createSleep, deleteSleep } from "../api/sleep";

// ============================================================
// 仪表盘数据类型
// ============================================================

interface DashboardData {
  profile: UserProfile | null;
  recentWorkouts: WorkoutRecord[];
  recentDiets: DietRecord[];
  recentSleeps: SleepRecord[];
}

// ============================================================
// 状态类型
// ============================================================

interface HealthState {
  // 用户
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;

  // 运动
  workouts: WorkoutRecord[];
  setWorkouts: (records: WorkoutRecord[]) => void;
  addWorkout: (data: Omit<CreateWorkoutRecord, "userId">) => Promise<void>;
  removeWorkout: (id: string) => Promise<void>;

  // 饮食
  diets: DietRecord[];
  totals: DailyNutritionTotals;
  setDiets: (records: DietRecord[]) => void;
  addDiet: (data: Omit<CreateDietRecord, "userId">) => Promise<void>;
  removeDiet: (id: string) => Promise<void>;

  // 睡眠
  sleeps: SleepRecord[];
  setSleeps: (records: SleepRecord[]) => void;
  addSleep: (data: Omit<CreateSleepRecord, "userId">) => Promise<void>;
  removeSleep: (id: string) => Promise<void>;

  // 加载 / 错误
  loading: boolean;
  error: string | null;
  setLoading: (v: boolean) => void;
  clearError: () => void;

  // 异步 action
  fetchDashboardData: () => Promise<void>;
}

// ============================================================
// Store
// ============================================================

export const useHealthStore = create<HealthState>((set) => ({
  // ---- 用户 ----
  profile: null,
  setProfile: (profile) => set({ profile }),
  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      const updated = await apiPut<UserProfile>("/profile", data);
      set({ profile: updated, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "更新档案失败";
      set({ error: message, loading: false });
      throw err;
    }
  },

  // ---- 运动 ----
  workouts: [],
  setWorkouts: (records) => set({ workouts: records }),
  addWorkout: async (data) => {
    set({ loading: true, error: null });
    try {
      const record = await createWorkout(data);
      set((s) => ({ workouts: [record, ...s.workouts], loading: false }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "保存运动记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },
  removeWorkout: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteWorkout(id);
      set((s) => ({
        workouts: s.workouts.filter((r) => r.id !== id),
        loading: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "删除运动记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },

  // ---- 饮食 ----
  diets: [],
  totals: { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
  setDiets: (records) => set({ diets: records }),
  addDiet: async (data) => {
    set({ loading: true, error: null });
    try {
      const record = await createDiet(data);
      set((s) => ({
        diets: [record, ...s.diets],
        totals: {
          totalCalories: s.totals.totalCalories + record.calories,
          totalProtein: s.totals.totalProtein + record.protein,
          totalCarbs: s.totals.totalCarbs + record.carbs,
          totalFat: s.totals.totalFat + record.fat,
        },
        loading: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "保存饮食记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },
  removeDiet: async (id) => {
    set({ loading: true, error: null });
    try {
      // 在删除前找到记录，用于更新营养汇总
      const found = useHealthStore.getState().diets.find((r) => r.id === id);
      await deleteDiet(id);
      set((s) => ({
        diets: s.diets.filter((r) => r.id !== id),
        totals: found
          ? {
              totalCalories: s.totals.totalCalories - found.calories,
              totalProtein: s.totals.totalProtein - found.protein,
              totalCarbs: s.totals.totalCarbs - found.carbs,
              totalFat: s.totals.totalFat - found.fat,
            }
          : s.totals,
        loading: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "删除饮食记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },

  // ---- 睡眠 ----
  sleeps: [],
  setSleeps: (records) => set({ sleeps: records }),
  addSleep: async (data) => {
    set({ loading: true, error: null });
    try {
      const record = await createSleep(data);
      set((s) => ({ sleeps: [record, ...s.sleeps], loading: false }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "保存睡眠记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },
  removeSleep: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteSleep(id);
      set((s) => ({
        sleeps: s.sleeps.filter((r) => r.id !== id),
        loading: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "删除睡眠记录失败";
      set({ error: message, loading: false });
      throw err;
    }
  },

  // ---- 通用 ----
  loading: false,
  error: null,
  setLoading: (loading) => set({ loading }),
  clearError: () => set({ error: null }),

  // ----------------------------------------------------------
  // 异步获取仪表盘数据
  // ----------------------------------------------------------
  fetchDashboardData: async () => {
    set({ loading: true, error: null });
    try {
      const data = await apiGet<DashboardData>("/health/dashboard");
      set({
        profile: data.profile,
        workouts: data.recentWorkouts,
        diets: data.recentDiets,
        sleeps: data.recentSleeps,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "加载数据失败";
      set({ error: message, loading: false });
    }
  },
}));
