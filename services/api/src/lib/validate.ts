// XingHealth API — Zod 校验中间件
// 提供通用的 validateBody / validateQuery preHandler 工厂

import { z } from "zod";
import type { FastifyRequest, FastifyReply } from "fastify";

/**
 * 创建请求体校验 preHandler
 * 校验通过后将解析后的数据写回 request.body
 */
export function validateBody(
  schema: z.ZodTypeAny,
): (request: FastifyRequest, reply: FastifyReply) => Promise<void> {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: "输入验证失败",
        details: result.error.flatten().fieldErrors,
      });
    }
    // 替换为 Zod 解析后的数据（含默认值、类型转换）
    request.body = result.data;
  };
}

/**
 * 创建查询参数校验 preHandler
 * 校验通过后将解析后的数据写回 request.query
 */
export function validateQuery(
  schema: z.ZodTypeAny,
): (request: FastifyRequest, reply: FastifyReply) => Promise<void> {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const result = schema.safeParse(request.query);
    if (!result.success) {
      return reply.status(400).send({
        success: false,
        error: "查询参数验证失败",
        details: result.error.flatten().fieldErrors,
      });
    }
    request.query = result.data;
  };
}
