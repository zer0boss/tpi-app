@echo off
title TPI Frontend Server

echo 🚀 开始启动 TPI 前端服务...

REM 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node --version

REM 检查npm是否安装
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未找到 npm，请先安装 npm
    pause
    exit /b 1
)

echo ✅ npm 已安装
npm --version

REM 安装依赖
echo 📦 安装依赖...
npm install
if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败
    pause
    exit /b 1
)

REM 构建生产版本
echo 🔨 构建生产版本...
npm run build
if %errorlevel% neq 0 (
    echo ❌ 构建失败
    pause
    exit /b 1
)

REM 启动服务器
echo 🚀 启动服务器...
npm run simple

pause