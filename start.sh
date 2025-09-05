#!/bin/bash

echo "========================================"
echo "  TobaccoPrice Intelligence v1.1"
echo "  卷烟价格监测系统启动脚本"
echo "========================================"
echo

echo "[1/3] 检查目录结构..."
if [ ! -f "backend/app.py" ]; then
    echo "❌ 错误: 找不到后端文件 backend/app.py"
    exit 1
fi
if [ ! -f "frontend/server.py" ]; then
    echo "❌ 错误: 找不到前端文件 frontend/server.py"
    exit 1
fi
echo "✅ 目录结构检查完成"

echo
echo "[2/3] 启动后端服务 (端口5000)..."
cd backend
python3 app.py &
BACKEND_PID=$!
cd ..
sleep 3

echo
echo "[3/3] 启动前端服务 (端口3000)..."
cd frontend  
python3 server.py &
FRONTEND_PID=$!
cd ..
sleep 2

echo
echo "========================================"
echo "✅ 服务启动完成！"
echo
echo "📡 后端API服务: http://localhost:5000"
echo "🌐 前端界面:   http://localhost:3000"
echo
echo "💡 提示:"
echo "   - 等待3-5秒后访问前端界面"
echo "   - 按 Ctrl+C 停止所有服务"
echo "   - 后端进程ID: $BACKEND_PID"
echo "   - 前端进程ID: $FRONTEND_PID"  
echo "========================================"
echo

# 等待用户中断
trap 'echo "正在停止服务..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo "服务已停止"; exit 0' INT

echo "系统运行中... 按 Ctrl+C 停止"
wait