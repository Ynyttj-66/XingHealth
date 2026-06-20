@echo off
chcp 65001 >nul
title 创建桌面快捷方式

echo.
echo   ╔══════════════════════════════════════╗
echo   ║   创建 XingHealth 桌面快捷方式       ║
echo   ╚══════════════════════════════════════╝
echo.

set "PROJECT_DIR=%~dp0"
set "DESKTOP=%USERPROFILE%\Desktop"

:: 创建启动快捷方式的 VBS 脚本
set "VBS_FILE=%TEMP%\xinghealth_shortcut.vbs"

echo Set WshShell = WScript.CreateObject("WScript.Shell") > "%VBS_FILE%"
echo Set Shortcut = WshShell.CreateShortcut("%DESKTOP%\XingHealth 启动.lnk") >> "%VBS_FILE%"
echo Shortcut.TargetPath = "%PROJECT_DIR%start.bat" >> "%VBS_FILE%"
echo Shortcut.WorkingDirectory = "%PROJECT_DIR%" >> "%VBS_FILE%"
echo Shortcut.Description = "一键启动 XingHealth 全栈服务" >> "%VBS_FILE%"
echo Shortcut.IconLocation = "%%SystemRoot%%\System32\imageres.dll,15" >> "%VBS_FILE%"
echo Shortcut.Save >> "%VBS_FILE%"

cscript //nologo "%VBS_FILE%"
del "%VBS_FILE%"

if exist "%DESKTOP%\XingHealth 启动.lnk" (
    echo   [✓] 桌面快捷方式已创建: XingHealth 启动.lnk
    echo.
    echo   双击桌面上的 "XingHealth 启动" 即可一键启动项目
) else (
    echo   [✗] 快捷方式创建失败，请手动操作：
    echo.
    echo   1. 右键点击项目根目录的 start.bat
    echo   2. 发送到 → 桌面快捷方式
    echo   3. 重命名为 "XingHealth 启动"
)

echo.
pause
