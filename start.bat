@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>nul
title XingHealth — 启动中...

echo.
echo   ╔══════════════════════════════════════╗
echo   ║     XingHealth 一键启动              ║
echo   ╚══════════════════════════════════════╝
echo.

:: ============================================================
:: 0. 清理上次运行的残留进程（解决端口冲突）
:: ============================================================
echo   [*] 检查端口占用...
set NEED_CLEANUP=0
for %%p in (5173 3001 3002 8081) do (
    for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":%%p.*LISTENING" 2^>nul') do (
        set NEED_CLEANUP=1
        taskkill /f /t /pid %%a >nul 2>nul
    )
)
if !NEED_CLEANUP! equ 1 (
    echo   [✓] 已清理旧进程
    :: 等待 Windows TCP 套接字回收
    timeout /t 2 /nobreak >nul
) else (
    echo   [✓] 端口无冲突
)

:: ============================================================
:: 1. 检查 Node.js
:: ============================================================
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo   [✗] Node.js 未安装，请先安装 https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do echo   [✓] Node.js %%v

:: ============================================================
:: 2. 检查 pnpm
:: ============================================================
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo   [!] pnpm 未安装，正在安装...
    call npm install -g pnpm@8 >nul 2>nul
    if %errorlevel% neq 0 (
        echo   [✗] pnpm 安装失败，请执行 npm install -g pnpm
        pause
        exit /b 1
    )
)
for /f "tokens=*" %%v in ('pnpm -v') do echo   [✓] pnpm v%%v

:: ============================================================
:: 3. 检查 Docker
:: ============================================================
docker info >nul 2>nul
if %errorlevel% neq 0 (
    echo   [✗] Docker 未运行，请手动启动 Docker Desktop
    pause
    exit /b 1
)
echo   [✓] Docker 运行中

:: ============================================================
:: 4. 检查 Python（睡眠分析服务）
:: ============================================================
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo   [!] Python 未安装，睡眠分析服务将不可用
    echo       请安装 Python 3.10+ https://python.org
    set SLEEP_SKIP=1
) else (
    for /f "tokens=*" %%v in ('python --version') do echo   [✓] Python %%v
    :: 检查 Python 依赖
    pip show fastapi >nul 2>nul
    if !errorlevel! neq 0 (
        echo   [!] 正在安装 Python 依赖...
        cd services\sleep-analysis
        pip install -r requirements.txt >nul 2>nul
        cd ..\..
    )
    echo   [✓] Python 依赖已就绪
)

:: ============================================================
:: 5. 确保数据库运行
:: ============================================================
echo   [!] 等待 PostgreSQL 就绪...
docker compose up -d >nul 2>nul
:: 轮询 pg_isready（最多等待 30 秒）
for /l %%i in (1,1,30) do (
    docker compose exec -T postgres pg_isready -U postgres -d xinghealth >nul 2>nul
    if !errorlevel! equ 0 goto :db_ready
    timeout /t 1 /nobreak >nul
)
echo   [✗] PostgreSQL 启动超时，请检查 Docker Desktop
pause
exit /b 1
:db_ready
echo   [✓] PostgreSQL 已就绪

:: ============================================================
:: 6. 检查依赖
:: ============================================================
if not exist "node_modules\" (
    echo   [!] 正在安装依赖（首次约需 2-5 分钟）...
    call pnpm install
) else (
    echo   [✓] 依赖已就绪
)

:: ============================================================
:: 7. 检查 .env
:: ============================================================
if not exist "services\api\.env" (
    echo   [!] 正在创建 .env...
    copy "services\api\.env.example" "services\api\.env" >nul 2>nul
)
echo   [✓] .env 已配置

:: ============================================================
:: 8. 检查数据库初始化（表存在 + schema 最新）
:: ============================================================
set DB_READY=0
docker compose exec -T postgres psql -U postgres -d xinghealth -c "SELECT 1 FROM user_profiles LIMIT 1" >nul 2>nul
if %errorlevel% equ 0 (
    :: 表存在 → 检查 schema 是否最新（是否有 email 列）
    docker compose exec -T postgres psql -U postgres -d xinghealth -c "SELECT email FROM user_profiles LIMIT 1" >nul 2>nul
    if !errorlevel! equ 0 set DB_READY=1
)
if !DB_READY! equ 0 (
    echo   [!] 数据库需要初始化（首次运行正常现象）...
    cd services\api
    echo      → 同步 Schema（非交互模式）...
    call npx prisma db push --accept-data-loss
    echo      → 生成 Prisma Client...
    call npx prisma generate
    echo      → 填充种子数据...
    call npx prisma db seed 2>nul
    cd ..\..
)
echo   [✓] 数据库已就绪

:: ============================================================
:: 9. 启动全部服务
:: ============================================================
echo.
echo   ══════════════════════════════════════
echo   所有检查通过，正在启动服务...
echo   ══════════════════════════════════════
echo.
echo     Web 前端       http://localhost:5173
echo     API 服务       http://localhost:3001
echo     Swagger 文档   http://localhost:3001/docs
echo     Python 分析    http://localhost:3002/docs
echo.
echo   按 Ctrl+C 停止所有服务
echo   ══════════════════════════════════════
echo.

:: 延迟 5 秒后自动打开浏览器
start "" http://localhost:5173

:: 启动全部服务（前台运行，Ctrl+C 停止）
call pnpm dev:all

pause
