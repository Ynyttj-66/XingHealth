// XingHealth Web — API 客户端（带 JWT 鉴权）

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ============================================================
// Token 管理
// ============================================================

const TOKEN_KEY = "xinghealth_jwt";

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
// 请求头构建
// ============================================================

function getHeaders(): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

// ============================================================
// 通用请求方法
// ============================================================

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string>,
): Promise<T> {
  // 构建 URL
  const queryString =
    params && Object.keys(params).length > 0
      ? "?" + new URLSearchParams(params).toString()
      : "";
  const url = `${BASE_URL}${path}${queryString}`;

  // 构建请求
  const init: RequestInit = {
    method,
    headers: getHeaders(),
  };
  if (body !== undefined && method !== "GET") {
    init.body = JSON.stringify(body);
  }

  // 发送请求
  const res = await fetch(url, init);

  // 401 自动清除 token
  if (res.status === 401) {
    clearToken();
  }

  // 解析响应
  const json: ApiResponse<T> = await res.json();

  if (!json.success || json.data === undefined) {
    throw new Error(json.error ?? "请求失败");
  }

  return json.data;
}

// ============================================================
// 公开方法
// ============================================================

export async function apiGet<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  return request<T>("GET", path, undefined, params);
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  return request<T>("POST", path, body);
}

export async function apiPut<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  return request<T>("PUT", path, body);
}

export async function apiDelete<T>(path: string): Promise<T> {
  return request<T>("DELETE", path);
}
