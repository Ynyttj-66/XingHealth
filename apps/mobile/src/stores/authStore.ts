// XingHealth Mobile — 认证状态管理 (Zustand)

import { create } from "zustand";
import type { UserProfile } from "@xing-health/shared";
import { setToken, clearToken, getToken } from "../api/client";
import { login as apiLogin, register as apiRegister } from "../api/auth";

// ============================================================
// Store 类型
// ============================================================

interface AuthState {
  token: string | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    age: number,
    height: number,
    weight: number,
    gender: string,
  ) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  restoreSession: () => Promise<void>;
}

// ============================================================
// Store 实现
// ============================================================

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  profile: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // ----------------------------------------------------------
  // 登录
  // ----------------------------------------------------------
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiLogin({ email, password });
      await setToken(result.token);
      set({
        token: result.token,
        profile: result.profile,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "登录失败";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  // ----------------------------------------------------------
  // 注册
  // ----------------------------------------------------------
  register: async (
    email: string,
    password: string,
    name: string,
    age: number,
    height: number,
    weight: number,
    gender: string,
  ) => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiRegister({
        email,
        password,
        name,
        age,
        height,
        weight,
        gender: gender as UserProfile["gender"],
      });
      await setToken(result.token);
      set({
        token: result.token,
        profile: result.profile,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "注册失败";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  // ----------------------------------------------------------
  // 退出登录
  // ----------------------------------------------------------
  logout: () => {
    void clearToken();
    set({ token: null, profile: null, isAuthenticated: false });
  },

  // ----------------------------------------------------------
  // 清除错误
  // ----------------------------------------------------------
  clearError: () => set({ error: null }),

  // ----------------------------------------------------------
  // 恢复会话（App 启动时检查 SecureStore 中是否有 token）
  // ----------------------------------------------------------
  restoreSession: async () => {
    try {
      const token = await getToken();
      if (!token) {
        set({ isAuthenticated: false, isLoading: false });
        return;
      }
      set({ token, isAuthenticated: true, isLoading: false });
    } catch {
      set({ isAuthenticated: false, isLoading: false });
    }
  },
}));
