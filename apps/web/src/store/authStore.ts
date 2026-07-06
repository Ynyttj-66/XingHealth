// XingHealth Web — 认证状态管理

import { create } from "zustand";
import type { UserProfile } from "@xing-health/shared";
import { setToken, clearToken } from "../api/client";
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
  restoreSession: () => void;
}

// ============================================================
// Store 实现
// ============================================================

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("xinghealth_jwt"),
  profile: null,
  isAuthenticated: !!localStorage.getItem("xinghealth_jwt"),
  isLoading: false,
  error: null,

  // ----------------------------------------------------------
  // 登录
  // ----------------------------------------------------------
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiLogin({ email, password });
      setToken(result.token);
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
      setToken(result.token);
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
    clearToken();
    set({ token: null, profile: null, isAuthenticated: false });
  },

  // ----------------------------------------------------------
  // 清除错误
  // ----------------------------------------------------------
  clearError: () => set({ error: null }),

  // ----------------------------------------------------------
  // 恢复会话（页面刷新时检查 token 是否有效）
  // ----------------------------------------------------------
  restoreSession: () => {
    const token = localStorage.getItem("xinghealth_jwt");
    if (!token) {
      set({ isAuthenticated: false, isLoading: false });
      return;
    }
    set({ isAuthenticated: true });
  },
}));
