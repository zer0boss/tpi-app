# TPI 应用环境配置说明

## 1. 环境变量配置文件 (.env)

### 完整的 .env 配置示例：

```bash
# ==================== 数据库配置 ====================
# 数据库主机地址
DB_HOST=localhost

# 数据库端口
DB_PORT=5432

# 数据库用户名
DB_USER=zeroboss

# 数据库密码
DB_PASSWORD=zhongbo8

# 数据库名称
DB_NAME=TPI

# 数据库连接池配置
DB_POOL_SIZE=10
DB_MAX_OVERFLOW=20

# ==================== 应用配置 ====================
# Flask 应用入口文件
FLASK_APP=app.py

# Flask 运行环境
FLASK_ENV=production

# Flask 调试模式
FLASK_DEBUG=False

# 应用运行端口
PORT=5000

# 应用主机地址
HOST=0.0.0.0

# ==================== 安全配置 ====================
# Flask 密钥（用于会话加密）
SECRET_KEY=your_generated_secret_key_here_replace_with_real_one

# JWT 密钥（用于令牌加密）
JWT_SECRET=tobacco_price_intelligence_secret_2024

# JWT 过期时间（小时）
JWT_EXPIRATION_HOURS=24

# ==================== 日志配置 ====================
# 日志级别
LOG_LEVEL=INFO

# 日志文件路径
LOG_FILE=/var/log/tpi/app.log

# ==================== 缓存配置 ====================
# Redis 配置（如果使用）
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_DB=0

# ==================== 其他配置 ====================
# 应用基础URL
BASE_URL=http://localhost:5000

# 允许的来源（CORS）
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5000

# 数据导入配置
DATA_IMPORT_BATCH_SIZE=1000
```

## 2. 数据库用户创建SQL

```sql
-- 创建数据库用户
CREATE USER zeroboss WITH PASSWORD 'zhongbo8';

-- 创建数据库
CREATE DATABASE TPI OWNER zeroboss;

-- 授予必要权限
GRANT ALL PRIVILEGES ON DATABASE TPI TO zeroboss;

-- 连接到TPI数据库并授予表权限
\c TPI
GRANT ALL ON SCHEMA public TO zeroboss;
```

## 3. PostgreSQL配置建议

### pg_hba.conf 配置：
```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   TPI             zeroboss                                md5
host    TPI             zeroboss        127.0.0.1/32            md5
host    TPI             zeroboss        ::1/128                 md5
```

### postgresql.conf 关键配置：
```
# 连接配置
listen_addresses = 'localhost'
port = 5432
max_connections = 100

# 内存配置
shared_buffers = 128MB
effective_cache_size = 1GB
work_mem = 4MB

# 日志配置
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_statement = 'error'
```

## 4. 系统服务配置

### Flask 应用服务配置 (/etc/systemd/system/tpi.service)：
```ini
[Unit]
Description=TPI Flask Application
After=network.target postgresql.service

[Service]
Type=simple
User=tpi
Group=tpi
WorkingDirectory=/var/www/tpi
Environment=PATH=/var/www/tpi/venv/bin
ExecStart=/var/www/tpi/venv/bin/gunicorn --workers 4 --bind 0.0.0.0:5000 app:app
ExecReload=/bin/kill -s HUP $MAINPID
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

## 5. Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your_domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态文件优化
    location /static {
        alias /var/www/tpi/static;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 6. 部署检查清单

- [ ] 数据库用户和数据库已创建
- [ ] PostgreSQL配置已优化
- [ ] 环境变量文件已配置
- [ ] 依赖包已安装
- [ ] 应用可以正常启动
- [ ] 系统服务已配置并运行
- [ ] Nginx反向代理已配置
- [ ] SSL证书已配置（生产环境）
- [ ] 防火墙规则已设置
- [ ] 日志目录已创建并设置权限

## 7. 常用管理命令

```bash
# 启动应用服务
sudo systemctl start tpi

# 停止应用服务
sudo systemctl stop tpi

# 重启应用服务
sudo systemctl restart tpi

# 查看服务状态
sudo systemctl status tpi

# 查看应用日志
sudo journalctl -u tpi -f

# 重新加载systemd配置
sudo systemctl daemon-reload
```