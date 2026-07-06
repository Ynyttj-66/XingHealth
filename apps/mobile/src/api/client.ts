// XingHealth Mobile — API 基础客户端（基于共享 createApiClient）
// 统一处理 JWT 鉴权、基础路径、错误格式

import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { createApiClient } from "@xing-health/shared";

/** API 基础地址（开发环境默认 localhost:3001） */
const BASE_URL: string =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ??
  "http://localhost:3001/api";

/** JWT Token 存储键 */
const TOKEN_KEY = "xinghealth_jwt";

// ============================================================
// Token 管理
// ============================================================

/** 从安全存储获取 JWT（异步） */
export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** 持久化 JWT */
export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

/** 清除 JWT */
export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ============================================================
// API 客户端实例
// ============================================================

const client = createApiClient({
  baseUrl: BASE_URL,
  getToken,
  setToken,
  clearToken,
});

export const { apiGet, apiPost, apiPut, apiDelete } = client;
