// XingHealth Web — 认证 API

import { apiPost } from "./client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@xing-health/shared";

export async function login(data: LoginRequest): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/auth/login", data);
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/auth/register", data);
}
