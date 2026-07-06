// XingHealth API — Fastify 服务工厂

import Fastify, {
  type FastifyInstance,
  type FastifyRequest,
  type FastifyReply,
} from "fastify";
import cors from "@fastify/cors";
import fjwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import rateLimit from "@fastify/rate-limit";
import helmet from "@fastify/helmet";
import { healthRoutes } from "./routes/health";
import { dietRoutes } from "./routes/diet";
import { foodSearchRoutes } from "./routes/food";
import { dashboardRoutes } from "./routes/dashboard";
import { authRoutes } from "./routes/auth";
import { sleepAnalysisRoutes } from "./routes/sleepAnalysis";
import type { PrismaClient } from "@prisma/client";

// ============================================================
// JWT 载荷类型
// ============================================================

export interface JwtPayload {
  sub: string;
  iat?: number;
  exp?: number;
}

// ============================================================
// 扩展 Fastify 类型
// ============================================================

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>;
  }

  interface FastifyRequest {
    user: JwtPayload;
  }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtPayload;
    user: JwtPayload;
  }
}

// ============================================================
// 服务工厂
// ============================================================

export async function buildServer(): Promise<FastifyInstance> {
  const server = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || "info",
    },
  });

  // ---------- 注册插件 ----------

  await server.register(cors, {
    origin: ["http://localhost:5173", "http://localhost:3000", "exp://"],
    credentials: true,
  });

  await server.register(fjwt, {
    secret: process.env.JWT_SECRET || "dev-secret-change-me",
  });

  // 生产环境 JWT Secret 安全检查
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.JWT_SECRET || process.env.JWT_SECRET === "dev-secret-change-me")
  ) {
    server.log.warn(
      "⚠️  警告：生产环境使用了默认 JWT_SECRET，请设置环境变量 JWT_SECRET 为强随机值！",
    );
  }

  // ---------- 安全插件 ----------

  await server.register(helmet, {
    contentSecurityPolicy: false, // Swagger UI 需要内联脚本
  });

  // 全局速率限制：每 IP 每分钟 100 请求
  await server.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
    keyGenerator: (request) => {
      return request.ip;
    },
  });

  // ---------- Swagger API 文档 ----------

  await server.register(swagger, {
    openapi: {
      info: {
        title: "XingHealth API",
        description: "跨平台健康追踪 App 后端 API",
        version: "1.0.0",
      },
      servers: [{ url: "http://localhost:3001", description: "开发环境" }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await server.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
      persistAuthorization: true,
    },
  });

  // ---------- JWT 鉴权装饰器 ----------

  server.decorate("authenticate", async function (
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({
        success: false,
        error: "未授权：无效的访问令牌",
      });
    }
  });

  // ---------- 健康检查 ----------

  server.get("/api/health", async () => ({
    success: true,
    message: "XingHealth API is running",
    timestamp: new Date().toISOString(),
  }));

  // ---------- 注入 Prisma（供路由使用）----------

  const { prisma } = await import("./lib/prisma");
  server.decorate("prisma", prisma);

  // ---------- 注册业务路由 ----------

  await server.register(authRoutes, { prefix: "/api" });
  await server.register(healthRoutes, { prefix: "/api" });
  await server.register(dietRoutes, { prefix: "/api" });
  await server.register(foodSearchRoutes, { prefix: "/api" });
  await server.register(dashboardRoutes, { prefix: "/api" });
  await server.register(sleepAnalysisRoutes, { prefix: "/api" });

  // 关闭时断开 Prisma
  server.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return server;
}
