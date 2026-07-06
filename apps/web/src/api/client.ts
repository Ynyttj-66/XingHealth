// XingHealth Web — API 客户端（基于共享 createApiClient）

import { createApiClient } from "@xing-health/shared";

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const TOKEN_KEY = "xinghealth_jwt";

// ============================================================
// Token 管理
// ============================================================

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// ============================================================
// API 客户端实例
// ============================================================

const client = createApiClient({
  baseUrl: BASE_URL,
  getToken,
  setToken,
  clearToken,
  onUnauthorized: () => {
    // token 过期时自动清除，AuthGuard 会在下次渲染时重定向到登录页
  },
});

export const { apiGet, apiPost, apiPut, apiDelete } = client;
