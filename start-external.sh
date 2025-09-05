#!/bin/bash

echo "========================================"
echo "  TobaccoPrice Intelligence v1.1"
echo "  外网部署启动脚本 (www.zeroboss.top:3333)"
echo "========================================"
echo

echo "[1/4] 检查目录结构..."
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
echo "[2/4] 检查防火墙端口..."
echo "💡 请确保以下端口已开放:"
echo "   - 3333 (前端服务)"
echo "   - 3334 (后端API服务)"
echo

echo "[3/4] 启动后端API服务 (端口3334)..."
cd backend
python3 app.py 3334 &
BACKEND_PID=$!
cd ..
sleep 3

echo
echo "[4/4] 启动前端服务 (端口3333)..."
cd frontend  
python3 server.py 3333 &
FRONTEND_PID=$!
cd ..
sleep 2

echo
echo "========================================"
echo "✅ 外网部署完成！"
echo
echo "🌐 外网访问地址: http://www.zeroboss.top:3333"
echo "📡 API服务地址:  http://www.zeroboss.top:3334"
echo "🏠 本地访问地址: http://localhost:3333"
echo
echo "💡 部署提示:"
echo "   - 确保域名 www.zeroboss.top 解析到本机IP"
echo "   - 确保防火墙开放端口 3333 和 3334"
echo "   - 确保路由器端口转发配置正确"
echo "   - 等待3-5秒后访问外网地址"
echo
echo "🔧 故障排查:"
echo "   - 检查端口占用: netstat -tlnp | grep :3333"
echo "   - 检查防火墙: sudo ufw status"
echo "   - 后端进程ID: $BACKEND_PID"
echo "   - 前端进程ID: $FRONTEND_PID"
echo "========================================"
echo

# 等待用户中断
trap 'echo "正在停止服务..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo "服务已停止"; exit 0' INT

echo "系统运行中... 按 Ctrl+C 停止"
echo "外网访问地址: http://www.zeroboss.top:3333"
wait