# TPI 系统部署指南

本指南详细说明如何部署Tobacco Price Intelligence (TPI) 系统，包括前端和后端服务的配置。

## 一键部署 (推荐)

项目包含了一键部署脚本，可以从零开始自动完成所有部署步骤：

### 直接下载并运行脚本

```bash
# 下载部署脚本
wget https://raw.githubusercontent.com/your-username/tpi/main/deploy.sh

# 添加执行权限
chmod +x deploy.sh

# 运行一键部署
./deploy.sh
```

### 或者克隆仓库后运行

```bash
# 克隆项目
git clone https://github.com/your-username/tpi.git
cd TPI

# 运行一键部署脚本
./deploy.sh
```

### 自定义部署参数

```bash
# 指定Git仓库和分支
./deploy.sh -r https://github.com/your-org/tpi.git -b develop

# 指定安装目录
./deploy.sh --dir /opt/tpi

# 查看所有选项
./deploy.sh --help
```

该脚本将自动完成以下任务：
1. 克隆Git仓库
2. 安装系统依赖
3. 配置MySQL数据库
4. 部署前端和后端应用
5. 配置Nginx反向代理
6. 设置系统服务
7. 启动所有服务

## 一键部署脚本详细说明

### 脚本功能

`deploy.sh` 脚本是一个完整的自动化部署解决方案，包含以下功能：

1. **系统检查**
   - 检查Ubuntu版本兼容性
   - 验证root权限
   - 更新系统包

2. **依赖安装**
   - 安装Node.js、Python、MySQL等系统依赖
   - 自动处理Node.js版本过旧的情况

3. **数据库配置**
   - 启动MySQL服务
   - 创建tpi数据库
   - 创建zeroboss用户并授予权限
   - 初始化表结构

4. **应用部署**
   - 后端：创建Python虚拟环境，安装依赖，配置环境变量
   - 前端：安装依赖，构建生产版本，配置环境变量

5. **服务配置**
   - 配置Nginx反向代理
   - 创建systemd服务文件
   - 设置文件权限

6. **服务启动**
   - 启动后端服务
   - 启动Nginx服务

### 使用方法

1. **准备工作**
   ```bash
   # 克隆项目到服务器
   git clone <repository-url>
   cd TPI
   
   # 添加执行权限
   chmod +x deploy.sh
   ```

2. **运行部署脚本**
   ```bash
   # 运行一键部署
   ./deploy.sh
   ```

3. **验证部署**
   部署完成后，可以通过以下URL访问：
   - 应用程序: `http://your-server-ip`
   - 健康检查: `http://your-server-ip/health`
   - 后端API: `http://your-server-ip/api/`

### 管理命令

部署完成后，可以使用以下命令管理服务：

```bash
# 查看后端服务状态
sudo systemctl status tpi-backend

# 重启后端服务
sudo systemctl restart tpi-backend

# 查看后端日志
sudo journalctl -u tpi-backend -f

# 重启Nginx
sudo systemctl restart nginx
```

### 故障排除

如果部署过程中遇到问题：

1. **检查系统要求**
   - 确保使用Ubuntu 20.04、22.04或24.04
   - 确保有足够的磁盘空间和内存

2. **查看详细日志**
   ```bash
   # 查看部署脚本输出
   ./deploy.sh 2>&1 | tee deploy.log
   
   # 查看系统服务日志
   sudo journalctl -u tpi-backend
   ```

3. **手动部署**
   如果一键部署失败，可以参考手动部署步骤进行部署

## 前端部署

### 开发环境运行

1. 进入前端目录：
   ```bash
   cd frontend
   ```

2. 安装依赖：
   ```bash
   npm install
   ```

3. 启动开发服务器：
   ```bash
   npm run dev
   ```

### 生产环境部署

1. 构建生产版本：
   ```bash
   npm run build
   ```

2. 启动生产服务器：
   ```bash
   # 使用简单服务器（推荐）
   npm run simple
   
   # 或使用原服务器
   npm start
   
   # 或直接使用node
   node simple-server.js
   ```

### 部署服务器启动脚本

项目包含了部署脚本以简化部署：

- **Windows**: 运行 `deploy.bat`
- **Linux/macOS**: 运行 `deploy.sh`

这些脚本会自动安装依赖、构建项目并启动服务器。

### 构建检查

如果遇到构建相关问题，可以访问以下端点检查构建状态：
- `/build-check` - 检查构建目录和文件是否存在

### 常见问题排查

1. **ENOENT: no such file or directory, stat '/dist/index.html'**
   - 问题原因：前端应用程序尚未构建
   - 解决方案：运行 `npm run build` 命令构建项目

2. **构建目录为空**
   - 问题原因：构建过程失败或未完成
   - 解决方案：检查构建日志，确保构建过程无错误

3. **静态资源404错误**
   - 问题原因：服务器配置不正确或构建文件缺失
   - 解决方案：检查服务器静态文件配置和构建输出

### 生产环境部署

1. 构建生产版本：
   ```bash
   npm run build
   ```

2. 构建后的文件位于 `dist/` 目录中，可部署到任何Web服务器。

## 后端部署

### 运行后端服务

1. 进入后端目录：
   ```bash
   cd backend
   ```

2. 安装Python依赖：
   ```bash
   pip install -r requirements.txt
   ```

3. 启动后端服务：
   ```bash
   python app.py
   ```

## 网络访问配置

### 局域网访问配置

#### 1. 前端配置

前端Vite开发服务器默认只绑定到localhost。要使其他设备可以访问，需要修改 `vite.config.ts`：

```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // 绑定到所有网络接口
    port: 5173,
  }
})
```

#### 2. 后端配置

后端Flask应用已经配置为监听所有网络接口：

```python
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
```

#### 3. 防火墙配置

确保防火墙允许以下端口：
- 前端：5173
- 后端：5000

Windows防火墙配置示例：
```cmd
# 添加入站规则允许5173端口
netsh advfirewall firewall add rule name="TPI Frontend" dir=in action=allow protocol=TCP localport=5173

# 添加入站规则允许5000端口
netsh advfirewall firewall add rule name="TPI Backend" dir=in action=allow protocol=TCP localport=5000
```

### 外网访问配置

#### 1. 使用Nginx反向代理

创建Nginx配置文件 `/etc/nginx/sites-available/tpi`：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或公网IP
    
    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # API请求代理到后端
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用配置：
```bash
ln -s /etc/nginx/sites-available/tpi /etc/nginx/sites-enabled/
nginx -t  # 测试配置
systemctl reload nginx  # 重新加载Nginx
```

#### 2. 端口映射（如果在NAT后面）

如果服务器在路由器后面，需要配置端口映射：
- 外部端口80映射到内部端口80
- 外部端口443映射到内部端口443

#### 3. SSL证书配置

使用Let's Encrypt获取免费SSL证书：
```bash
# 安装certbot
apt install certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d your-domain.com

# 自动续期
crontab -e
# 添加以下行：
0 12 * * * /usr/bin/certbot renew --quiet
```

## 环境变量配置

### 前端环境变量

在 `frontend/.env` 文件中配置开发环境变量：

```bash
# 开发环境API基础URL
VITE_API_BASE_URL=http://localhost:5000/api

# 生产环境API基础URL
VITE_API_BASE_URL_PROD=/api

# 应用名称
VITE_APP_NAME=Tobacco Price Intelligence

# 应用版本
VITE_APP_VERSION=2.2

# 生产环境标识
VITE_ENV=production
```

生产环境可以使用 `frontend/.env.production` 文件：

```bash
# 生产环境API基础URL
VITE_API_BASE_URL_PROD=/api

# 应用名称
VITE_APP_NAME=Tobacco Price Intelligence

# 应用版本
VITE_APP_VERSION=2.2

# 生产环境标识
VITE_ENV=production
```

### 后端环境变量

在 `backend/.env` 文件中配置：

```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=tpi
DB_USER=zeroboss
DB_PASSWORD=zhongbo8

# 应用配置
FLASK_APP=app.py
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
HOST=0.0.0.0
```

## 数据库配置

### MySQL数据库设置

1. 创建数据库和用户：
   ```sql
   CREATE DATABASE tpi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'zeroboss'@'%' IDENTIFIED BY 'zhongbo8';
   GRANT ALL PRIVILEGES ON tpi.* TO 'zeroboss'@'%';
   FLUSH PRIVILEGES;
   ```

2. 初始化表结构：
   ```bash
   mysql -u zeroboss -p tpi < config/init.sql
   ```

## 故障排除

### 常见问题

#### 1. 其他设备无法访问开发服务器

检查：
- Vite配置中的host是否设置为'0.0.0.0'
- 防火墙是否阻止了端口5173
- 网络连接是否正常

#### 2. API请求失败

检查：
- 后端服务是否正在运行
- API基础URL配置是否正确
- 防火墙是否阻止了端口5000
- 数据库连接是否正常

#### 3. 跨域问题

确保后端已启用CORS：
```python
from flask_cors import CORS
app = Flask(__name__)
CORS(app)  # 启用CORS
```

### 日志查看

#### 前端日志
```bash
# 开发服务器日志
npm run dev
```

#### 后端日志
```bash
# Flask应用日志
python app.py
```

## 性能优化

### 前端优化

1. 启用Gzip压缩（Nginx配置）：
   ```nginx
   gzip on;
   gzip_vary on;
   gzip_min_length 1024;
   gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
   ```

2. 启用浏览器缓存：
   ```nginx
   location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
       expires 1y;
       add_header Cache-Control "public, immutable";
   }
   ```

### 后端优化

1. 使用数据库连接池：
   ```python
   import mysql.connector.pooling
   
   DB_CONFIG = {
       'pool_name': 'tpi_pool',
       'pool_size': 10,
       'host': os.environ.get('DB_HOST', 'localhost'),
       'port': int(os.environ.get('DB_PORT', 3306)),
       'database': os.environ.get('DB_NAME', 'tpi'),
       'user': os.environ.get('DB_USER', 'zeroboss'),
       'password': os.environ.get('DB_PASSWORD', 'zhongbo8')
   }
   ```

2. 启用Flask应用调试模式（仅开发环境）：
   ```python
   app.run(host='0.0.0.0', port=5000, debug=True)
   ```

## 安全建议

1. 生产环境中关闭Flask调试模式
2. 使用HTTPS加密传输
3. 定期更新依赖包
4. 限制数据库用户权限
5. 使用环境变量存储敏感信息
6. 启用防火墙并只开放必要端口