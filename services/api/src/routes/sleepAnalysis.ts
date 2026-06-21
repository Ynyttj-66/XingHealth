// XingHealth API — 睡眠分析代理路由
// 将请求转发到 Python 睡眠分析微服务（FastAPI :3002）

import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import type { ApiResponse } from "@xing-health/shared";

// ============================================================
// 配置
// ============================================================

const SLEEP_SERVICE_URL =
  process.env.SLEEP_SERVICE_URL ?? "http://localhost:3002";

// ============================================================
// 路由注册
// ============================================================

export async function sleepAnalysisRoutes(
  server: FastifyInstance,
): Promise<void> {
  // ==========================================================
  // POST /api/sleep/analyze
  // 单次睡眠分析：推断睡眠阶段分布
  // ==========================================================
  server.post(
    "/sleep/analyze",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<unknown> | void> => {
      try {
        const response = await fetch(`${SLEEP_SERVICE_URL}/api/sleep/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request.body),
        });

        const data = await response.json();

        if (!response.ok) {
          server.log.error(
            { status: response.status, body: data },
            "Python 睡眠分析服务返回错误",
          );
          return reply.status(502).send({
            success: false,
            error:
              (data as { detail?: string })?.detail ??
              "睡眠分析服务暂时不可用",
          });
        }

        return reply.send(data);
      } catch (err: unknown) {
        server.log.error(err, "无法连接 Python 睡眠分析服务");
        return reply.status(502).send({
          success: false,
          error: "睡眠分析服务暂时不可用，请稍后重试",
        });
      }
    },
  );

  // ==========================================================
  // POST /api/sleep/trend
  // 30 天睡眠趋势分析
  // ==========================================================
  server.post(
    "/sleep/trend",
    { preHandler: [server.authenticate] },
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<unknown> | void> => {
      try {
        const response = await fetch(`${SLEEP_SERVICE_URL}/api/sleep/trend`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request.body),
        });

        const data = await response.json();

        if (!response.ok) {
          server.log.error(
            { status: response.status, body: data },
            "Python 趋势分析服务返回错误",
          );
          return reply.status(502).send({
            success: false,
            error:
              (data as { detail?: string })?.detail ??
              "趋势分析服务暂时不可用",
          });
        }

        return reply.send(data);
      } catch (err: unknown) {
        server.log.error(err, "无法连接 Python 趋势分析服务");
        return reply.status(502).send({
          success: false,
          error: "趋势分析服务暂时不可用，请稍后重试",
        });
      }
    },
  );
}
