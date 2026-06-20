// XingHealth — 环境检查脚本
// 用法: node scripts/check-env.mjs
// 全部通过 → exit 0，有问题 → exit 1

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { createServer } from "node:net";

// ============================================================
// 工具函数
// ============================================================

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";

let failures = 0;
const results = [];

function log(label, ok, detail = "") {
  const icon = ok ? `${GREEN}✓${RESET}` : `${RED}✗${RESET}`;
  const msg = `${icon} ${label}${detail ? ` ${CYAN}${detail}${RESET}` : ""}`;
  console.log(`  ${msg}`);
  results.push({ label, ok, detail });
  if (!ok) failures++;
}

function check(label, fn) {
  try {
    const detail = fn();
    log(label, true, detail);
  } catch (e) {
    log(label, false, e.message);
  }
}

async function checkPort(port) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close();
      resolve(true);
    });
    server.listen(port, "127.0.0.1");
  });
}

// ============================================================
// 主流程
// ============================================================

console.log(`\n${BOLD}${CYAN}╔══════════════════════════════════════╗${RESET}`);
console.log(`${BOLD}${CYAN}║   XingHealth 环境检查               ║${RESET}`);
console.log(`${BOLD}${CYAN}╚══════════════════════════════════════╝${RESET}\n`);

// 1. Node.js 版本
check("Node.js ≥ 18", () => {
  const v = process.versions.node;
  const major = parseInt(v.split(".")[0], 10);
  if (major < 18) throw new Error(`当前 ${v}，需要 ≥ 18`);
  return `v${v}`;
});

// 2. pnpm 版本
check("pnpm ≥ 8", () => {
  let out;
  try {
    out = execSync("pnpm --version", { encoding: "utf8", timeout: 5000 }).trim();
  } catch {
    throw new Error("pnpm 未安装，请执行 npm install -g pnpm");
  }
  const major = parseInt(out.split(".")[0], 10);
  if (major < 8) throw new Error(`当前 ${out}，需要 ≥ 8`);
  return `v${out}`;
});

// 3. Docker 是否运行
check("Docker 运行中", () => {
  let out;
  try {
    out = execSync("docker info --format {{.ServerVersion}}", {
      encoding: "utf8",
      timeout: 8000,
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
  } catch {
    throw new Error("Docker 未运行或无权限，请启动 Docker Desktop");
  }
  return `Server ${out}`;
});

// 4. Python ≥ 3.11
check("Python ≥ 3.11", () => {
  let out;
  try {
    out = execSync("python --version", { encoding: "utf8", timeout: 5000 }).trim();
  } catch {
    try {
      out = execSync("python3 --version", { encoding: "utf8", timeout: 5000 }).trim();
    } catch {
      throw new Error("Python 未安装");
    }
  }
  const match = out.match(/(\d+)\.(\d+)/);
  if (!match) throw new Error(`无法解析版本: ${out}`);
  const major = parseInt(match[1], 10);
  const minor = parseInt(match[2], 10);
  if (major < 3 || (major === 3 && minor < 11)) {
    throw new Error(`当前 ${out}，需要 ≥ 3.11`);
  }
  return out;
});

// 5. services/api/.env
check(".env 文件存在", () => {
  const envPath = new URL("../services/api/.env", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
  if (!existsSync(envPath)) throw new Error("services/api/.env 不存在，请从 .env.example 复制");
  const content = readFileSync(envPath, "utf8");
  if (!content.includes("DATABASE_URL")) throw new Error("DATABASE_URL 未配置");
  return envPath;
});

// 6. PostgreSQL 容器
check("PostgreSQL 容器运行", () => {
  let out;
  try {
    out = execSync('docker compose ps --format json 2>/dev/null || docker compose ps --format "{{.Status}}"', {
      encoding: "utf8",
      timeout: 8000,
      cwd: new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
  } catch {
    throw new Error("无法查询容器状态，请执行 pnpm db:up");
  }
  if (!out.includes("Up") && !out.includes("running")) {
    throw new Error("容器未运行，请执行 pnpm db:up");
  }
  const healthy = out.includes("healthy") || out.includes("Up");
  return healthy ? "healthy" : "running";
});

// 7. 端口可用性（异步）
console.log("");
const ports = [
  [5432, "PostgreSQL"],
  [3001, "Node.js API"],
  [3002, "Python 分析"],
  [5173, "Web 前端"],
];
for (const [port, name] of ports) {
  const available = await checkPort(port);
  log(
    `端口 ${port} (${name})`,
    available,
    available ? "可用" : "已被占用（如服务已在运行则正常）",
  );
}

// ============================================================
// 汇总
// ============================================================

console.log(`\n${BOLD}${CYAN}──────────────────────────────────────${RESET}`);
if (failures === 0) {
  console.log(`${GREEN}${BOLD}  ✓ 全部检查通过，环境就绪！${RESET}\n`);
  console.log(`  运行 ${CYAN}pnpm dev:all${RESET} 启动全部服务\n`);
  process.exit(0);
} else {
  console.log(`${RED}${BOLD}  ✗ ${failures} 项检查未通过${RESET}\n`);
  const failed = results.filter((r) => !r.ok);
  console.log(`  修复建议：`);
  if (failed.some((r) => r.label.includes("pnpm"))) {
    console.log(`    → npm install -g pnpm@8`);
  }
  if (failed.some((r) => r.label.includes("Docker"))) {
    console.log(`    → 启动 Docker Desktop 或执行 docker info`);
  }
  if (failed.some((r) => r.label.includes("Python"))) {
    console.log(`    → 安装 Python 3.11+ https://python.org`);
  }
  if (failed.some((r) => r.label.includes(".env"))) {
    console.log(`    → cp services/api/.env.example services/api/.env`);
  }
  if (failed.some((r) => r.label.includes("PostgreSQL"))) {
    console.log(`    → pnpm db:up`);
  }
  console.log("");
  process.exit(1);
}
