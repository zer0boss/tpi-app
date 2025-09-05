@echo off
chcp 65001 >nul
echo ========================================
echo   TobaccoPrice Intelligence v1.1
echo   外网部署启动脚本 (www.zeroboss.top:3333)
echo ========================================
echo.

echo [1/4] 检查目录结构...
if not exist "backend\app.py" (
    echo ❌ 错误: 找不到后端文件 backend\app.py
    pause
    exit /b 1
)
if not exist "frontend\server.py" (
    echo ❌ 错误: 找不到前端文件 frontend\server.py  
    pause
    exit /b 1
)
echo ✅ 目录结构检查完成

echo.
echo [2/4] 检查防火墙端口...
echo 💡 请确保以下端口已开放:
echo    - 3333 (前端服务)
echo    - 3334 (后端API服务)
echo.

echo [3/4] 启动后端API服务 (端口3334)...
start "TPI-Backend-External" cmd /k "cd /d %~dp0backend && python app.py 3334"
timeout /t 3 /nobreak >nul

echo.
echo [4/4] 启动前端服务 (端口3333)...
start "TPI-Frontend-External" cmd /k "cd /d %~dp0frontend && python server.py 3333"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo ✅ 外网部署完成！
echo.
echo 🌐 外网访问地址: http://www.zeroboss.top:3333
echo 📡 API服务地址:  http://www.zeroboss.top:3334
echo 🏠 本地访问地址: http://localhost:3333
echo.
echo 💡 部署提示: 
echo    - 确保域名 www.zeroboss.top 解析到本机IP
echo    - 确保防火墙开放端口 3333 和 3334
echo    - 确保路由器端口转发配置正确
echo    - 等待3-5秒后访问外网地址
echo.
echo 🔧 故障排查:
echo    - 检查端口占用: netstat -an ^| findstr :3333
echo    - 检查防火墙: 控制面板 ^> Windows防火墙
echo    - 检查路由器: 登录路由器管理界面设置端口转发
echo ========================================
echo.
set /p choice="是否打开外网地址? (y/n): "
if /i "%choice%"=="y" start http://www.zeroboss.top:3333