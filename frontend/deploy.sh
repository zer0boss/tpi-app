#!/bin/bash

# TPI 前端部署脚本
# 此脚本将安装依赖、构建项目并启动服务器

echo "🚀 开始部署 TPI 前端..."

# 检查Node.js是否安装
if ! command -v node &> /dev/null
then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查npm是否安装
if ! command -v npm &> /dev/null
then
    echo "❌ 错误: 未找到 npm，请先安装 npm"
    exit 1
fi

echo "✅ npm 版本: $(npm --version)"

# 进入脚本所在目录
cd "$(dirname "$0")" || exit 1

# 安装依赖
echo "📦 安装依赖..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi

# 构建生产版本
echo "🔨 构建生产版本..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi

# 检查构建结果
if [ ! -d "dist" ] || [ ! -f "dist/index.html" ]; then
    echo "❌ 构建目录或index.html文件不存在"
    echo "构建目录内容:"
    ls -la dist/
    exit 1
fi

echo "✅ 构建成功完成"
echo "构建目录内容:"
ls -la dist/

# 启动服务器
echo "🚀 启动服务器..."
npm run simple