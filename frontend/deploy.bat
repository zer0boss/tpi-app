@echo off
title TPI 前端部署

echo 🚀 开始部署 TPI 前端...

REM 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node --version

REM 检查npm是否安装
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 npm，请先安装 npm
    pause
    exit /b 1
)

echo ✅ npm 已安装
npm --version

REM 进入脚本所在目录
cd /d "%~dp0"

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

REM 检查构建结果
if not exist "dist\index.html" (
    echo ❌ 构建目录或index.html文件不存在
    echo 构建目录内容:
    dir dist\
    pause
    exit /b 1
)

echo ✅ 构建成功完成
echo 构建目录内容:
dir dist\

REM 启动服务器
echo 🚀 启动服务器...
npm run simple