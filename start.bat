@echo off
chcp 65001 >nul
echo ========================================
echo   TobaccoPrice Intelligence v1.1
echo   卷烟价格监测系统启动脚本
echo ========================================
echo.

echo [1/3] 检查目录结构...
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
echo [2/3] 启动后端服务 (端口5000)...
start "TPI-Backend" cmd /k "cd /d %~dp0backend && python app.py"
timeout /t 3 /nobreak >nul

echo.
echo [3/3] 启动前端服务 (端口3000)...
start "TPI-Frontend" cmd /k "cd /d %~dp0frontend && python server.py"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo ✅ 服务启动完成！
echo.
echo 📡 后端API服务: http://localhost:5000
echo 🌐 前端界面:   http://localhost:3000
echo.
echo 💡 提示: 
echo    - 等待3-5秒后访问前端界面
echo    - 关闭此窗口不会停止服务
echo    - 要停止服务请关闭对应的命令窗口
echo ========================================
echo.
echo 按任意键打开浏览器访问系统...
pause >nul
start http://localhost:3000