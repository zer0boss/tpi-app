#!/bin/bash

# TPI Frontend 启动脚本

echo "🚀 开始启动 TPI 前端服务..."

# 检查Node.js是否安装
if ! command -v node &> /dev/null
then
    echo "❌ 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查npm是否安装
if ! command -v npm &> /dev/null
then
    echo "❌ 未找到 npm，请先安装 npm"
    exit 1
fi

echo "✅ npm 版本: $(npm --version)"

# 进入前端目录
cd "$(dirname "$0")" || exit 1

# 安装依赖
echo "📦 安装依赖..."
npm install

# 构建生产版本
echo "🔨 构建生产版本..."
npm run build

# 启动服务器
echo "🚀 启动服务器..."
npm run simple