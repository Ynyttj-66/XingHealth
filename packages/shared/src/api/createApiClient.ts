// XingHealth — 共享 API 客户端工厂
// Web 和 Mobile 共用此工厂，各自注入平台特定的 token 存储

// ============================================================
// 类型
// ============================================================

export interface ApiClientConfig {
  /** API 基础 URL */
  baseUrl: string;
  /** 获取 JWT token */
  getToken: () => string | null;
  /** 设置 JWT token（登录时调用） */
  setToken?: (token: string) => void;
  /** 清除 JWT token（登出时调用） */
  clearToken?: () => void;
  /** 未授权回调（token 过期时触发） */
  onUnauthorized?: () => void;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ============================================================
// 工厂函数
// ============================================================

export function createApiClient(config: ApiClientConfig) {
  // ---- 请求头 ----
  function getHeaders(): HeadersInit {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    const token = config.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  // ---- 通用请求 ----
  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    params?: Record<string, string>,
  ): Promise<T> {
    const queryString =
      params && Object.keys(params).length > 0
        ? "?" + new URLSearchParams(params).toString()
        : "";
    const url = `${config.baseUrl}${path}${queryString}`;

    const init: RequestInit = {
      method,
      headers: getHeaders(),
    };
    if (body !== undefined && method !== "GET") {
      init.body = JSON.stringify(body);
    }

    const res = await fetch(url, init);

    // 401 → 触发回调
    if (res.status === 401) {
      config.clearToken?.();
      config.onUnauthorized?.();
    }

    const json: ApiResponse<T> = await res.json();

    if (!json.success || json.data === undefined) {
      throw new Error(json.error ?? "请求失败");
    }

    return json.data;
  }

  // ---- 公开方法 ----
  return {
    apiGet: <T>(path: string, params?: Record<string, string>) =>
      request<T>("GET", path, undefined, params),

    apiPost: <T>(path: string, body?: unknown) =>
      request<T>("POST", path, body),

    apiPut: <T>(path: string, body?: unknown) =>
      request<T>("PUT", path, body),

    apiDelete: <T>(path: string) =>
      request<T>("DELETE", path),
  };
}
