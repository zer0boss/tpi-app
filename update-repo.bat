@echo off
title TPI 仓库更新脚本

echo ==================================================
echo 🚀 TPI 仓库更新脚本 (Windows)
echo ==================================================
echo.

REM 检查是否在Git仓库目录中
git rev-parse --git-dir >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 当前目录不是Git仓库
    echo 请先进入TPI项目的根目录再运行此脚本
    echo.
    pause
    exit /b 1
)

echo ✅ 检测到Git仓库
echo 当前分支: 
git branch --show-current
echo.

REM 获取远程仓库信息
echo 获取远程仓库信息...
git remote -v
echo.

REM 检查是否有未提交的更改
echo 检查本地更改状态...
git status --porcelain > temp_status.txt
set /p status_check=<temp_status.txt
if defined status_check (
    echo ⚠️  检测到未提交的更改:
    git status --short
    echo.
    echo 请选择操作:
    echo 1. 暂存并提交更改
    echo 2. 放弃更改
    echo 3. 取消更新
    echo.
    choice /c 123 /m "请选择操作"
    if errorlevel 3 (
        del temp_status.txt
        echo 已取消更新
        pause
        exit /b 0
    )
    if errorlevel 2 (
        echo 放弃本地更改...
        git reset --hard HEAD
        git clean -fd
    )
    if errorlevel 1 (
        echo 暂存并提交更改...
        git add .
        git commit -m "Auto commit before update %date% %time%"
        if %errorlevel% neq 0 (
            echo ❌ 提交失败
            del temp_status.txt
            pause
            exit /b 1
        )
    )
)
del temp_status.txt

REM 获取最新的远程更改
echo.
echo 🔄 获取远程仓库最新更改...
git fetch origin
if %errorlevel% neq 0 (
    echo ❌ 获取远程更改失败
    pause
    exit /b 1
)

REM 显示本地和远程状态
echo.
echo 当前状态:
git status -sb
echo.

REM 检查是否有更新
git rev-list HEAD..origin/main --count > temp_count.txt
set /p update_count=<temp_count.txt
del temp_count.txt

if %update_count% equ 0 (
    echo ✅ 本地代码已是最新版本
    echo.
    pause
    exit /b 0
)

echo ⚠️  检测到 %update_count% 个新提交
echo.

REM 显示即将更新的更改
echo 即将合并的更改:
git log --oneline HEAD..origin/main
echo.

REM 确认更新
echo 是否继续更新?
choice /m "确认更新"
if errorlevel 2 (
    echo 已取消更新
    pause
    exit /b 0
)

REM 拉取并合并最新更改
echo.
echo 🚀 拉取并合并最新更改...
git pull origin main
if %errorlevel% neq 0 (
    echo ❌ 更新失败，请手动解决冲突
    echo 可能需要运行: git stash 保存更改后再更新
    pause
    exit /b 1
)

echo.
echo ✅ 仓库更新完成!
echo.

REM 显示更新后的状态
echo 最新的提交:
git log --oneline -5
echo.

pause