import { create } from "zustand";
import type {
  UserProfile,
  WorkoutRecord,
  DietRecord,
  SleepRecord,
} from "@xing-health/shared";
import { fetchDashboard } from "../api/dashboard";

// ============================================================
// 状态类型
// ============================================================

interface HealthState {
  // 用户
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;

  // 运动
  workouts: WorkoutRecord[];
  setWorkouts: (records: WorkoutRecord[]) => void;
  addWorkout: (record: WorkoutRecord) => void;
  removeWorkout: (id: string) => void;

  // 饮食
  diets: DietRecord[];
  setDiets: (records: DietRecord[]) => void;
  addDiet: (record: DietRecord) => void;
  removeDiet: (id: string) => void;

  // 睡眠
  sleeps: SleepRecord[];
  setSleeps: (records: SleepRecord[]) => void;
  addSleep: (record: SleepRecord) => void;
  removeSleep: (id: string) => void;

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
  profile: null,
  setProfile: (profile) => set({ profile }),

  workouts: [],
  setWorkouts: (records) => set({ workouts: records }),
  addWorkout: (record) =>
    set((s) => ({ workouts: [record, ...s.workouts] })),
  removeWorkout: (id) =>
    set((s) => ({ workouts: s.workouts.filter((r) => r.id !== id) })),

  diets: [],
  setDiets: (records) => set({ diets: records }),
  addDiet: (record) => set((s) => ({ diets: [record, ...s.diets] })),
  removeDiet: (id) =>
    set((s) => ({ diets: s.diets.filter((r) => r.id !== id) })),

  sleeps: [],
  setSleeps: (records) => set({ sleeps: records }),
  addSleep: (record) => set((s) => ({ sleeps: [record, ...s.sleeps] })),
  removeSleep: (id) =>
    set((s) => ({ sleeps: s.sleeps.filter((r) => r.id !== id) })),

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
      const data = await fetchDashboard();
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
