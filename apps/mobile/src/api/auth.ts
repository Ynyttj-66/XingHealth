// XingHealth Mobile — 认证 API

import { apiPost } from "./client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@xing-health/shared";

/** 用户登录 */
export async function login(data: LoginRequest): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/auth/login", data);
}

/** 用户注册 */
export async function register(data: RegisterRequest): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/auth/register", data);
}
