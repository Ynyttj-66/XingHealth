// XingHealth API — 健康数据路由
// 全部路由使用直接 prisma 导入 + FastifyRequest.user 类型

import {
  type FastifyInstance,
  type FastifyRequest,
  type FastifyReply,
} from "fastify";
import { prisma } from "../lib/prisma";
import type {
  UserProfile,
  WorkoutRecord,
  DietRecord,
  SleepRecord,
  CreateUserProfile,
  UpdateUserProfile,
  CreateWorkoutRecord,
  CreateDietRecord,
  CreateSleepRecord,
  ApiResponse,
  PaginatedResponse,
} from "@xing-health/shared";

// ============================================================
// 用户档案 CRUD
// ============================================================

async function userProfileRoutes(server: FastifyInstance): Promise<void> {
  server.get(
    "/profile",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<UserProfile> | void> => {
      const userId = request.user.sub;

      const profile = await prisma.userProfile.findUnique({
        where: { id: userId },
      });
      if (!profile) {
        return reply.status(404).send({
          success: false,
          error: "用户档案不存在",
        } satisfies ApiResponse<null>);
      }

      return {
        success: true,
        data: profile as unknown as UserProfile,
      } satisfies ApiResponse<UserProfile>;
    },
  );

  server.post(
    "/profile",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<UserProfile> | void> => {
      const userId = request.user.sub;
      const body = request.body as CreateUserProfile;

      const profile = await prisma.userProfile.create({
        data: { id: userId, ...body },
      });

      return reply.status(201).send({
        success: true,
        data: profile as unknown as UserProfile,
      } satisfies ApiResponse<UserProfile>);
    },
  );

  server.put(
    "/profile",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<UserProfile> | void> => {
      const userId = request.user.sub;
      const body = request.body as UpdateUserProfile;

      const profile = await prisma.userProfile.update({
        where: { id: userId },
        data: body,
      });

      return {
        success: true,
        data: profile as unknown as UserProfile,
      } satisfies ApiResponse<UserProfile>;
    },
  );
}

// ============================================================
// 运动记录 CRUD
// ============================================================

async function workoutRoutes(server: FastifyInstance): Promise<void> {
  server.get(
    "/workouts",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
    ): Promise<ApiResponse<PaginatedResponse<WorkoutRecord>>> => {
      const userId = request.user.sub;
      const { page = "1", limit = "20" } = request.query as {
        page?: string;
        limit?: string;
      };

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
      const skip = (pageNum - 1) * limitNum;

      const [data, total] = await Promise.all([
        prisma.workoutRecord.findMany({
          where: { userId },
          orderBy: { timestamp: "desc" },
          skip,
          take: limitNum,
        }),
        prisma.workoutRecord.count({ where: { userId } }),
      ]);

      return {
        success: true,
        data: {
          data: data as unknown as WorkoutRecord[],
          total,
          page: pageNum,
          limit: limitNum,
          hasMore: skip + data.length < total,
        },
      } satisfies ApiResponse<PaginatedResponse<WorkoutRecord>>;
    },
  );

  server.post(
    "/workouts",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<WorkoutRecord> | void> => {
      const userId = request.user.sub;
      const body = request.body as CreateWorkoutRecord;

      const record = await prisma.workoutRecord.create({
        data: { ...body, userId },
      });

      return reply.status(201).send({
        success: true,
        data: record as unknown as WorkoutRecord,
      } satisfies ApiResponse<WorkoutRecord>);
    },
  );

  server.delete(
    "/workouts/:id",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<null> | void> => {
      const userId = request.user.sub;
      const { id } = request.params as { id: string };

      const record = await prisma.workoutRecord.findFirst({
        where: { id, userId },
      });
      if (!record) {
        return reply.status(404).send({
          success: false,
          error: "记录不存在",
        });
      }

      await prisma.workoutRecord.delete({ where: { id } });
      return {
        success: true,
        message: "已删除",
      } satisfies ApiResponse<null>;
    },
  );
}

// ============================================================
// 饮食记录 CRUD
// ============================================================

async function legacyDietRoutes(server: FastifyInstance): Promise<void> {
  server.get(
    "/diets",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
    ): Promise<ApiResponse<PaginatedResponse<DietRecord>>> => {
      const userId = request.user.sub;
      const { page = "1", limit = "20" } = request.query as {
        page?: string;
        limit?: string;
      };

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
      const skip = (pageNum - 1) * limitNum;

      const [data, total] = await Promise.all([
        prisma.dietRecord.findMany({
          where: { userId },
          orderBy: { timestamp: "desc" },
          skip,
          take: limitNum,
        }),
        prisma.dietRecord.count({ where: { userId } }),
      ]);

      return {
        success: true,
        data: {
          data: data as unknown as DietRecord[],
          total,
          page: pageNum,
          limit: limitNum,
          hasMore: skip + data.length < total,
        },
      } satisfies ApiResponse<PaginatedResponse<DietRecord>>;
    },
  );

  server.post(
    "/diets",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<DietRecord> | void> => {
      const userId = request.user.sub;
      const body = request.body as CreateDietRecord;

      const record = await prisma.dietRecord.create({
        data: { ...body, userId },
      });

      return reply.status(201).send({
        success: true,
        data: record as unknown as DietRecord,
      } satisfies ApiResponse<DietRecord>);
    },
  );

  server.delete(
    "/diets/:id",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<null> | void> => {
      const userId = request.user.sub;
      const { id } = request.params as { id: string };

      const record = await prisma.dietRecord.findFirst({
        where: { id, userId },
      });
      if (!record) {
        return reply.status(404).send({
          success: false,
          error: "记录不存在",
        });
      }

      await prisma.dietRecord.delete({ where: { id } });
      return {
        success: true,
        message: "已删除",
      } satisfies ApiResponse<null>;
    },
  );
}

// ============================================================
// 睡眠记录 CRUD
// ============================================================

async function legacySleepRoutes(server: FastifyInstance): Promise<void> {
  server.get(
    "/sleeps",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
    ): Promise<ApiResponse<PaginatedResponse<SleepRecord>>> => {
      const userId = request.user.sub;
      const { page = "1", limit = "20" } = request.query as {
        page?: string;
        limit?: string;
      };

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
      const skip = (pageNum - 1) * limitNum;

      const [data, total] = await Promise.all([
        prisma.sleepRecord.findMany({
          where: { userId },
          orderBy: { startTime: "desc" },
          skip,
          take: limitNum,
        }),
        prisma.sleepRecord.count({ where: { userId } }),
      ]);

      return {
        success: true,
        data: {
          data: data as unknown as SleepRecord[],
          total,
          page: pageNum,
          limit: limitNum,
          hasMore: skip + data.length < total,
        },
      } satisfies ApiResponse<PaginatedResponse<SleepRecord>>;
    },
  );

  server.post(
    "/sleeps",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<SleepRecord> | void> => {
      const userId = request.user.sub;
      const body = request.body as CreateSleepRecord;

      const record = await prisma.sleepRecord.create({
        data: { ...body, userId },
      });

      return reply.status(201).send({
        success: true,
        data: record as unknown as SleepRecord,
      } satisfies ApiResponse<SleepRecord>);
    },
  );

  server.delete(
    "/sleeps/:id",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<null> | void> => {
      const userId = request.user.sub;
      const { id } = request.params as { id: string };

      const record = await prisma.sleepRecord.findFirst({
        where: { id, userId },
      });
      if (!record) {
        return reply.status(404).send({
          success: false,
          error: "记录不存在",
        });
      }

      await prisma.sleepRecord.delete({ where: { id } });
      return {
        success: true,
        message: "已删除",
      } satisfies ApiResponse<null>;
    },
  );
}

// ============================================================
// 聚合导出
// ============================================================

export async function healthRoutes(server: FastifyInstance): Promise<void> {
  await userProfileRoutes(server);
  await workoutRoutes(server);
  await legacyDietRoutes(server);
  await legacySleepRoutes(server);
}
