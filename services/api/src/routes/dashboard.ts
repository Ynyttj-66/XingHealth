// XingHealth API — 仪表盘聚合数据路由
// GET /api/health/dashboard — 需要 JWT 鉴权，返回当前用户的摘要数据

import { type FastifyInstance, type FastifyRequest, type FastifyReply } from "fastify";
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
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<DashboardData> | void> => {
      try {
        const userId = request.user.sub;

        // 获取当前用户的档案
        const profile = await prisma.userProfile.findUnique({
          where: { id: userId },
        });

        if (!profile) {
          return reply.status(404).send({
            success: false,
            error: "用户不存在",
          });
        }

        // 获取该用户的最近记录
        const [recentWorkouts, recentDiets, recentSleeps] = await Promise.all([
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
        ]);

        // 去除 passwordHash 的 profile
        const { passwordHash: _, ...safeProfile } = profile as typeof profile & { passwordHash?: string };

        return {
          success: true,
          data: {
            profile: safeProfile as unknown as UserProfile,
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
