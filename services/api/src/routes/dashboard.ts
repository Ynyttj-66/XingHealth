// XingHealth API — 仪表盘聚合数据路由
// GET /api/health/dashboard — 无需鉴权，返回公开摘要数据

import { type FastifyInstance, type FastifyRequest } from "fastify";
import { prisma } from "../lib/prisma";
import type { ApiResponse, UserProfile, WorkoutRecord, DietRecord, SleepRecord } from "@xing-health/shared";

interface DashboardData {
  profile: UserProfile | null;
  recentWorkouts: WorkoutRecord[];
  recentDiets: DietRecord[];
  recentSleeps: SleepRecord[];
}

export async function dashboardRoutes(server: FastifyInstance): Promise<void> {
  server.get(
    "/health/dashboard",
    async (_request: FastifyRequest): Promise<ApiResponse<DashboardData>> => {
      try {
        // 取第一个用户作为默认展示用户
        const firstUser = await prisma.userProfile.findFirst({
          orderBy: { createdAt: "asc" },
        });

        const userId = firstUser?.id;

        const [recentWorkouts, recentDiets, recentSleeps] = userId
          ? await Promise.all([
              prisma.workoutRecord.findMany({
                where: { userId },
                orderBy: { timestamp: "desc" },
                take: 10,
              }),
              prisma.dietRecord.findMany({
                where: { userId },
                orderBy: { timestamp: "desc" },
                take: 10,
              }),
              prisma.sleepRecord.findMany({
                where: { userId },
                orderBy: { startTime: "desc" },
                take: 7,
              }),
            ])
          : [[], [], []];

        return {
          success: true,
          data: {
            profile: firstUser as unknown as UserProfile | null,
            recentWorkouts: recentWorkouts as unknown as WorkoutRecord[],
            recentDiets: recentDiets as unknown as DietRecord[],
            recentSleeps: recentSleeps as unknown as SleepRecord[],
          },
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "获取仪表盘数据失败";
        server.log.error(err);
        return { success: false, error: message };
      }
    },
  );
}
