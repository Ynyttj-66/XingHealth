// XingHealth Mobile — API 基础客户端
// 统一处理 JWT 鉴权、基础路径、错误格式

import * as SecureStore from "expo-secure-store";

/** API 基础地址 */
const BASE_URL = "https://api.healthapp.com";

/** JWT Token 存储键 */
const TOKEN_KEY = "xinghealth_jwt";

// ============================================================
// Token 管理
// ============================================================

/** 从安全存储获取 JWT */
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
// 通用请求封装
// ============================================================

/** API 错误 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** 请求配置 */
interface RequestConfig {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
  params?: Record<string, string>;
}

/**
 * 发送带 JWT 鉴权的 API 请求
 * 所有异步操作均有 try/catch 错误处理，不使用 any
 */
export async function apiRequest<TResponse>(
  config: RequestConfig,
): Promise<TResponse> {
  const token = await getToken();
  if (!token) {
    throw new ApiError("未登录：缺少 JWT Token", 401, null);
  }

  // 构建查询字符串
  const queryString =
    config.params && Object.keys(config.params).length > 0
      ? "?" + new URLSearchParams(config.params).toString()
      : "";

  const url = `${BASE_URL}${config.path}${queryString}`;

  // 构建请求
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const init: RequestInit = {
    method: config.method,
    headers,
  };

  if (config.body !== undefined && config.method !== "GET") {
    init.body = JSON.stringify(config.body);
  }

  // 发送请求
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "网络请求失败，请检查网络连接";
    throw new ApiError(message, 0, err);
  }

  // 解析响应体
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  // 非 2xx 响应视为错误
  if (!response.ok) {
    const errorMessage = extractErrorMessage(data, response.status);
    throw new ApiError(errorMessage, response.status, data);
  }

  return data as TResponse;
}

/** 从响应体提取错误消息 */
function extractErrorMessage(data: unknown, status: number): string {
  if (data === null || data === undefined) {
    return `请求失败 (HTTP ${status})`;
  }
  if (typeof data === "string") {
    return data;
  }
  if (typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.error === "string") return obj.error;
    if (typeof obj.message === "string") return obj.message;
  }
  return `请求失败 (HTTP ${status})`;
}
