// XingHealth API — 饮食记录路由
// 端点：GET /api/diet · POST /api/diet · DELETE /api/diet/:id
// 全部从 JWT 提取 userId，无需调用方传递

import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { prisma } from "../lib/prisma";
import type {
  DietRecord,
  CreateDietRecord,
  ApiResponse,
} from "@xing-health/shared";

// ============================================================
// 当日营养汇总类型
// ============================================================

interface DailyNutritionTotals {
  /** 总卡路里 */
  totalCalories: number;
  /** 总蛋白质 (g) */
  totalProtein: number;
  /** 总碳水 (g) */
  totalCarbs: number;
  /** 总脂肪 (g) */
  totalFat: number;
}

interface DietDateResponse {
  records: DietRecord[];
  totals: DailyNutritionTotals;
}

// ============================================================
// 路由注册
// ============================================================

export async function dietRoutes(server: FastifyInstance): Promise<void> {
  // ==========================================================
  // GET /api/diet?date=2026-06-20
  // 查询某天饮食记录 + 当日营养汇总
  // ==========================================================
  server.get(
    "/diet",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<DietDateResponse> | void> => {
      const userId = request.user.sub;
      const { date } = request.query as { date?: string };

      if (!date) {
        return reply.status(400).send({
          success: false,
          error: "缺少必填参数：date（日期，格式 YYYY-MM-DD）",
        });
      }

      // 计算当日起止时间
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setDate(dayEnd.getDate() + 1);

      try {
        const records = await prisma.dietRecord.findMany({
          where: {
            userId,
            timestamp: {
              gte: dayStart,
              lt: dayEnd,
            },
          },
          orderBy: { timestamp: "desc" },
        });

        // 计算营养汇总
        const totals: DailyNutritionTotals = records.reduce(
          (acc, r) => ({
            totalCalories: acc.totalCalories + r.calories,
            totalProtein: acc.totalProtein + r.protein,
            totalCarbs: acc.totalCarbs + r.carbs,
            totalFat: acc.totalFat + r.fat,
          }),
          { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
        );

        // 保留两位小数
        for (const key of Object.keys(totals) as (keyof DailyNutritionTotals)[]) {
          totals[key] = Math.round(totals[key] * 100) / 100;
        }

        return {
          success: true,
          data: {
            records: records as unknown as DietRecord[],
            totals,
          },
        };
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "查询饮食记录失败";
        server.log.error(err);
        return reply.status(500).send({ success: false, error: message });
      }
    },
  );

  // ==========================================================
  // POST /api/diet
  // 新增饮食记录（userId 从 JWT 提取）
  // ==========================================================
  server.post(
    "/diet",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<DietRecord> | void> => {
      const userId = request.user.sub;
      const body = request.body as CreateDietRecord;

      // 基础校验
      if (!body.foodName || body.foodName.trim().length === 0) {
        return reply.status(400).send({
          success: false,
          error: "食物名称不能为空",
        });
      }
      if (body.calories < 0) {
        return reply.status(400).send({
          success: false,
          error: "卡路里不能为负数",
        });
      }

      try {
        const record = await prisma.dietRecord.create({
          data: {
            foodName: body.foodName.trim(),
            calories: body.calories,
            protein: body.protein,
            carbs: body.carbs,
            fat: body.fat,
            mealType: body.mealType,
            userId, // 从 JWT 提取
            timestamp: body.timestamp ? new Date(body.timestamp) : new Date(),
          },
        });

        return reply.status(201).send({
          success: true,
          data: record as unknown as DietRecord,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "创建饮食记录失败";
        server.log.error(err);
        return reply.status(500).send({ success: false, error: message });
      }
    },
  );

  // ==========================================================
  // DELETE /api/diet/:id
  // 删除饮食记录（验证所有权）
  // ==========================================================
  server.delete(
    "/diet/:id",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<null> | void> => {
      const userId = request.user.sub;
      const { id } = request.params as { id: string };

      if (!id) {
        return reply.status(400).send({
          success: false,
          error: "缺少记录 ID",
        });
      }

      try {
        const existing = await prisma.dietRecord.findUnique({ where: { id } });
        if (!existing) {
          return reply.status(404).send({
            success: false,
            error: "饮食记录不存在",
          });
        }

        // 所有权检查
        if (existing.userId !== userId) {
          return reply.status(403).send({
            success: false,
            error: "无权删除此记录",
          });
        }

        await prisma.dietRecord.delete({ where: { id } });

        return {
          success: true,
          message: "已删除",
        };
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "删除饮食记录失败";
        server.log.error(err);
        return reply.status(500).send({ success: false, error: message });
      }
    },
  );
}
