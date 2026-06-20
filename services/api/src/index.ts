// XingHealth API — 入口

import { buildServer } from "./server";

async function main() {
  const server = await buildServer();

  const port = parseInt(process.env.PORT || "3001", 10);
  const host = process.env.HOST || "0.0.0.0";

  try {
    await server.listen({ port, host });
    console.log(`[XingHealth API] 服务已启动 → http://${host}:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }

  // 优雅关闭
  const shutdown = async (signal: string) => {
    console.log(`\n[${signal}] 正在关闭服务...`);
    await server.close();
    process.exit(0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main();
