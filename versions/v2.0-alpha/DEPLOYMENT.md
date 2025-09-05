# TobaccoPrice Intelligence - 外网部署指南

## 🌐 访问地址
- **外网访问**: http://www.zeroboss.top:3333 (通过路由器端口转发)
- **内网访问**: http://192.168.1.68:3000
- **本地访问**: http://localhost:3000

## 📦 部署启动

### 使用原有启动脚本
```bash
# Windows
cd TPI
start.bat

# Linux/Mac
cd TPI
./start.sh
```

### 手动启动
```bash
# 启动后端API (端口5000)
cd TPI/backend
python app.py

# 启动前端服务 (端口3000) 
cd TPI/frontend
python server.py
```

## 🔧 路由器端口转发配置 (重要)

需要在路由器管理界面配置**路径转发**或**反向代理**：

| 外网访问地址 | 转发到内网服务 |
|--------------|--------------------|
| `http://www.zeroboss.top:3333/` (主页) | `http://192.168.1.68:3000/` (前端服务) |
| `http://www.zeroboss.top:3333/api/*` (API) | `http://192.168.1.68:5000/api/*` (后端服务) |

**配置示例 (Nginx反向代理):**
```nginx
server {
    listen 3333;
    server_name www.zeroboss.top;

    location /api/ {
        proxy_pass http://192.168.1.68:5000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://192.168.1.68:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🎯 API智能路由

系统会根据访问域名自动选择正确的API地址：

| 访问地址 | API地址 |
|---------|---------|
| http://www.zeroboss.top:3333 | http://www.zeroboss.top:3333/api |
| http://192.168.1.68:3000 | http://192.168.1.68:5000/api |
| http://localhost:3000 | http://localhost:5000/api |

## 🔍 故障排查

### 1. 检查端口占用
```bash
# Windows
netstat -an | findstr :3333
netstat -an | findstr :3334

# Linux/Mac
netstat -tlnp | grep :3333
netstat -tlnp | grep :3334
```

### 2. 检查服务状态
- 访问 http://www.zeroboss.top:3334/api/dashboard 测试API
- 访问 http://www.zeroboss.top:3333 测试前端

### 3. 常见问题

#### 问题：外网无法访问
**解决方案：**
1. 检查域名解析是否正确
2. 确认防火墙端口已开放
3. 确认路由器端口转发已配置
4. 检查服务是否绑定到 0.0.0.0 而非 127.0.0.1

#### 问题：API加载失败
**解决方案：**
1. 检查后端服务是否正常运行
2. 检查API端口3334是否开放
3. 浏览器F12查看网络请求错误信息

#### 问题：数据库连接失败
**解决方案：**
1. 检查MySQL服务是否运行
2. 确认数据库配置信息正确
3. 检查网络连接到数据库服务器

## 📊 监控和日志

### 服务监控
```bash
# 检查进程
ps aux | grep "python.*app.py"
ps aux | grep "python.*server.py"

# 检查端口监听
ss -tlnp | grep :3333
ss -tlnp | grep :3334
```

### 日志位置
- 前端日志：控制台输出
- 后端日志：控制台输出
- 系统日志：/var/log/ (Linux)

## 🚀 性能优化

### 1. 生产环境建议
- 使用 Gunicorn 替代 Flask 开发服务器
- 配置 Nginx 反向代理
- 启用 SSL/HTTPS

### 2. Gunicorn 部署示例
```bash
# 安装gunicorn
pip install gunicorn

# 启动后端
cd backend
gunicorn -w 4 -b 0.0.0.0:3334 app:app

# 启动前端
cd frontend  
gunicorn -w 2 -b 0.0.0.0:3333 server:app
```

## 📈 扩展配置

### 1. 负载均衡
可配置多个后端实例提升性能

### 2. SSL证书
为www.zeroboss.top配置SSL证书，启用HTTPS访问

### 3. CDN加速
配置静态资源CDN加速，提升访问速度

---

## 📞 技术支持

如遇部署问题：
1. 检查本文档的故障排查章节
2. 查看系统日志输出
3. 确认网络和防火墙配置

**外网访问地址**: http://www.zeroboss.top:3333