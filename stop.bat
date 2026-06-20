@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>nul
title XingHealth — 停止服务

echo.
echo   ╔══════════════════════════════════════╗
echo   ║     XingHealth 停止所有服务          ║
echo   ╚══════════════════════════════════════╝
echo.

:: ============================================================
:: 1. 按端口精确终止进程（避免误杀系统其他进程）
:: ============================================================
echo   [*] 停止服务进程...
set KILLED=0

:: 定义端口→服务名映射
set PORTS=5173:Web前端 3001:API服务 3002:Python分析 8081:Expo移动端

for %%e in (!PORTS!) do (
    :: 解析 "端口:名称"
    for /f "tokens=1,2 delims=:" %%p in ("%%e") do (
        set PORT=%%p
        set NAME=%%q
        :: 查找该端口的 LISTENING 进程 PID
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":!PORT! " ^| findstr "LISTENING"') do (
            set PID=%%a
            if not "!PID!"=="" (
                set /a KILLED+=1
                taskkill /f /t /pid !PID! >nul 2>nul
                if !errorlevel! equ 0 (
                    echo   [✓] 已终止 !NAME! (PID !PID!，端口 !PORT!)
                ) else (
                    echo   [!] 无法终止 PID !PID! (端口 !PORT!)
                )
            )
        )
    )
)

if !KILLED! equ 0 (
    echo   [✓] 无可终止的服务进程
)

:: ============================================================
:: 2. 停止 Docker 容器
:: ============================================================
echo   [*] 停止 PostgreSQL...
docker compose down >nul 2>nul
if !errorlevel! equ 0 (
    echo   [✓] PostgreSQL 容器已停止并移除
) else (
    :: 静默失败 — 容器可能已被手动停止
    echo   [✓] PostgreSQL 容器未运行（或已停止）
)

:: ============================================================
:: 3. 兜底清理：终止残留的 node/python 孤儿进程
::    （仅针对本项目端口范围，不会误杀其他应用）
:: ============================================================
echo   [*] 清理残留进程...
set ORPHAN=0
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173 :3001 :3002 :8081" ^| findstr "LISTENING"') do (
    set /a ORPHAN+=1
    taskkill /f /t /pid %%a >nul 2>nul
)
if !ORPHAN! gtr 0 (
    echo   [✓] 已清理 !ORPHAN! 个残留进程
) else (
    echo   [✓] 无残留进程
)

:: ============================================================
:: 4. 确认状态
:: ============================================================
echo.
echo   ──────── 端口状态 ────────
for %%p in (5173 3001 3002 8081 5432) do (
    set FOUND=0
    for /f %%a in ('netstat -ano ^| findstr ":%%p " ^| findstr "LISTENING" ^| find /c ":"') do (
        set FOUND=%%a
    )
    if !FOUND! gtr 0 (
        echo     %%p : 占用中
    ) else (
        echo     %%p : 空闲 ✓
    )
)

echo.
echo   ══════════════════════════════════════
echo   XingHealth 已停止
echo   ══════════════════════════════════════
echo.
echo   再次启动请双击 start.bat
echo.

pause
