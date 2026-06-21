// XingHealth API — 认证路由
// POST /api/auth/register — 用户注册
// POST /api/auth/login    — 用户登录

import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { hash, compare } from "bcryptjs";
import { prisma } from "../lib/prisma";
import type {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  ApiResponse,
  UserProfile,
} from "@xing-health/shared";

// ============================================================
// 常量
// ============================================================

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ============================================================
// 工具函数
// ============================================================

/** 将 Prisma 返回的 UserProfile 转为 API 响应（去除 passwordHash） */
function toProfileResponse(row: {
  id: string;
  email: string | null;
  name: string;
  age: number;
  height: number;
  weight: number;
  gender: string;
  dailyCalorieGoal: number | null;
  dailyProteinGoal: number | null;
  dailyCarbsGoal: number | null;
  dailyFatGoal: number | null;
  weeklyWorkoutGoal: number | null;
  dailySleepGoalHours: number | null;
}): UserProfile {
  return {
    id: row.id,
    email: row.email ?? undefined,
    name: row.name,
    age: row.age,
    height: row.height,
    weight: row.weight,
    gender: row.gender as UserProfile["gender"],
    dailyCalorieGoal: row.dailyCalorieGoal ?? undefined,
    dailyProteinGoal: row.dailyProteinGoal ?? undefined,
    dailyCarbsGoal: row.dailyCarbsGoal ?? undefined,
    dailyFatGoal: row.dailyFatGoal ?? undefined,
    weeklyWorkoutGoal: row.weeklyWorkoutGoal ?? undefined,
    dailySleepGoalHours: row.dailySleepGoalHours ?? undefined,
  };
}

// ============================================================
// 路由注册
// ============================================================

export async function authRoutes(server: FastifyInstance): Promise<void> {
  // ==========================================================
  // POST /api/auth/register
  // ==========================================================
  server.post(
    "/auth/register",
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<AuthResponse> | void> => {
      const body = request.body as RegisterRequest;

      // ---- 输入验证 ----
      if (!body.email || !EMAIL_REGEX.test(body.email)) {
        return reply.status(400).send({
          success: false,
          error: "请输入有效的邮箱地址",
        });
      }

      if (!body.password || body.password.length < MIN_PASSWORD_LENGTH) {
        return reply.status(400).send({
          success: false,
          error: `密码长度至少为 ${MIN_PASSWORD_LENGTH} 位`,
        });
      }

      if (!body.name || body.name.trim().length === 0) {
        return reply.status(400).send({
          success: false,
          error: "姓名不能为空",
        });
      }

      // ---- 检查邮箱是否已注册 ----
      const existing = await prisma.userProfile.findUnique({
        where: { email: body.email },
      });
      if (existing) {
        return reply.status(409).send({
          success: false,
          error: "该邮箱已被注册",
        });
      }

      // ---- 创建用户 ----
      let passwordHash: string;
      try {
        passwordHash = await hash(body.password, SALT_ROUNDS);
      } catch {
        return reply.status(500).send({
          success: false,
          error: "服务器内部错误",
        });
      }

      const profile = await prisma.userProfile.create({
        data: {
          email: body.email,
          passwordHash,
          name: body.name.trim(),
          age: body.age,
          height: body.height,
          weight: body.weight,
          gender: body.gender,
        },
      });

      // ---- 签发 JWT ----
      const token = server.jwt.sign(
        { sub: profile.id },
        { expiresIn: "7d" },
      );

      return reply.status(201).send({
        success: true,
        data: {
          token,
          profile: toProfileResponse(profile),
        },
      } satisfies ApiResponse<AuthResponse>);
    },
  );

  // ==========================================================
  // POST /api/auth/login
  // ==========================================================
  server.post(
    "/auth/login",
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<AuthResponse> | void> => {
      const body = request.body as LoginRequest;

      // ---- 输入验证 ----
      if (!body.email || !body.password) {
        return reply.status(400).send({
          success: false,
          error: "请输入邮箱和密码",
        });
      }

      // ---- 查找用户 ----
      const profile = await prisma.userProfile.findUnique({
        where: { email: body.email },
      });
      if (!profile || !profile.passwordHash) {
        return reply.status(401).send({
          success: false,
          error: "邮箱或密码错误",
        });
      }

      // ---- 校验密码 ----
      const valid = await compare(body.password, profile.passwordHash);
      if (!valid) {
        return reply.status(401).send({
          success: false,
          error: "邮箱或密码错误",
        });
      }

      // ---- 签发 JWT ----
      const token = server.jwt.sign(
        { sub: profile.id },
        { expiresIn: "7d" },
      );

      return {
        success: true,
        data: {
          token,
          profile: toProfileResponse(profile),
        },
      } satisfies ApiResponse<AuthResponse>;
    },
  );
}
