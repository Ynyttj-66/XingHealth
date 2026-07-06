// XingHealth — 共享 API 客户端工厂
// Web 和 Mobile 共用此工厂，各自注入平台特定的 token 存储

// ============================================================
// 类型
// ============================================================

export interface ApiClientConfig {
  /** API 基础 URL */
  baseUrl: string;
  /** 获取 JWT token（支持同步和异步，移动端 SecureStore 为异步） */
  getToken: () => string | null | Promise<string | null>;
  /** 设置 JWT token（登录时调用） */
  setToken?: (token: string) => void | Promise<void>;
  /** 清除 JWT token（登出时调用） */
  clearToken?: () => void | Promise<void>;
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
  async function getHeaders(): Promise<HeadersInit> {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    const token = await config.getToken();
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
      headers: await getHeaders(),
    };
    if (body !== undefined && method !== "GET") {
      init.body = JSON.stringify(body);
    }

    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (err: unknown) {
      const message =
        err instanceof TypeError && err.message === "Failed to fetch"
          ? "无法连接到服务器，请确认 API 服务已启动 (pnpm dev:api)"
          : err instanceof Error
            ? err.message
            : "网络请求失败";
      throw new Error(message);
    }

    // 401 → 触发回调
    if (res.status === 401) {
      await config.clearToken?.();
      config.onUnauthorized?.();
    }

    let json: ApiResponse<T>;
    try {
      json = await res.json();
    } catch {
      throw new Error(`请求失败 (HTTP ${res.status})`);
    }

    if (!json.success || json.data === undefined) {
      throw new Error(json.error ?? json.message ?? "请求失败");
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
