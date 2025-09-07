# Ubuntu Server 24 部署指南

本指南提供了在Ubuntu Server 24.04 LTS上部署完整Web应用程序的详细步骤，包括系统初始化、环境配置、应用部署和安全加固等。

## 1. 系统初始化和安全配置

### 1.1 系统更新
```bash
# 更新系统包列表
sudo apt update

# 升级所有已安装的包
sudo apt upgrade -y

# 清理不需要的包
sudo apt autoremove -y
```

### 1.2 配置防火墙(UFW)
```bash
# 启用UFW防火墙
sudo ufw enable

# 设置默认策略
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 允许SSH连接
sudo ufw allow ssh

# 允许HTTP和HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 查看防火墙状态
sudo ufw status verbose
```

### 1.3 SSH安全配置
```bash
# 备份SSH配置文件
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup

# 编辑SSH配置文件
sudo nano /etc/ssh/sshd_config
```

在配置文件中修改以下参数：
```
Port 2222                    # 更改SSH端口（可选）
PermitRootLogin no           # 禁止root直接登录
PasswordAuthentication no    # 禁用密码认证（使用SSH密钥）
PubkeyAuthentication yes     # 启用公钥认证
PermitEmptyPasswords no      # 禁止空密码
MaxAuthTries 3               # 限制认证尝试次数
ClientAliveInterval 300      # 设置客户端活跃间隔
ClientAliveCountMax 2        # 设置客户端活跃计数最大值
```

重启SSH服务：
```bash
sudo systemctl restart sshd
```

### 1.4 创建非root用户
```bash
# 创建新用户（替换username为实际用户名）
sudo adduser tpi

# 将用户添加到sudo组
sudo usermod -aG sudo tpi

# 切换到新用户
su - tpi
```

## 2. 环境准备（安装必要软件包）

### 2.1 安装基础工具
```bash
sudo apt install -y \
  curl \
  wget \
  git \
  vim \
  nano \
  unzip \
  software-properties-common \
  apt-transport-https \
  ca-certificates \
  gnupg \
  lsb-release
```

### 2.2 安装Python环境
```bash
# 安装Python 3和pip
sudo apt install -y python3 python3-pip python3-venv

# 安装pipenv（推荐用于Flask项目）
  # 安装pipx
  sudo apt install -y pipx

  # 安装pipenv
  pipx install pipenv

  # 验证安装
  pipenv --version

# 将pipenv添加到PATH（添加到~/.bashrc或~/.profile）
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### 2.3 安装Node.js环境
```bash
# 添加NodeSource仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# 安装Node.js
sudo apt install -y nodejs

# 验证安装
node --version
npm --version
```

### 2.4 安装数据库客户端
```bash
# 安装PostgreSQL客户端
sudo apt install -y postgresql-client
```

## 3. 数据库安装和配置（PostgreSQL）

### 3.1 安装PostgreSQL
```bash
# 安装PostgreSQL和附加工具
sudo apt install -y postgresql postgresql-contrib

# 启动并启用PostgreSQL服务
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3.2 PostgreSQL初始配置
```bash
# 切换到postgres用户
sudo -u postgres psql

# 在PostgreSQL shell中执行以下命令：
# 创建数据库用户
CREATE USER zeroboss WITH PASSWORD 'zhongbo8';

# 创建数据库
CREATE DATABASE TPI OWNER zeroboss;

# 授予必要权限
GRANT ALL PRIVILEGES ON DATABASE TPI TO zeroboss;

# 退出PostgreSQL shell
\q
```

### 3.3 配置PostgreSQL访问
```bash
# 编辑pg_hba.conf文件
sudo nano /etc/postgresql/16/main/pg_hba.conf
```

添加以下行以允许应用用户通过本地连接：
```
local   TPI    zeroboss    md5
```

```bash
# 编辑postgresql.conf文件
sudo nano /etc/postgresql/16/main/postgresql.conf
```

修改以下配置：
```
listen_addresses = 'localhost'  # 仅监听本地连接
```

重启PostgreSQL服务：
```bash
sudo systemctl restart postgresql
```

## 4. 后端应用部署（Python Flask）

### 4.1 准备Flask应用
```bash
# 创建应用目录
sudo mkdir -p /var/www/tpi
sudo chown $USER:$USER /var/www/tpi

# 克隆或复制您的Flask应用到该目录
git clone https://github.com/zer0boss/tpi-app.git /var/www/tpi

# 进入应用目录
cd /var/www/tpi

# 创建虚拟环境
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 或使用pipenv（如果项目使用pipenv）
# pipenv install
```

### 4.2 配置环境变量
```bash
# 创建环境变量文件
nano /var/www/tpi/.env
```

添加必要的环境变量：
```
FLASK_APP=app.py
FLASK_ENV=production
DATABASE_URL=postgresql://zeroboss:zhongbo8@localhost/TPI
SECRET_KEY=your_secret_key_here
```

这一部分看K:\vscode\TPI\ENV_CONFIG.md

### 4.3 测试应用运行
```bash
# 激活虚拟环境
source /var/www/tpi/venv/bin/activate

# 运行应用（测试）
python app.py
```

## 5. 前端应用部署（React）

### 5.1 构建React应用
```bash
# 克隆或复制React应用
git clone https://github.com/zer0boss/tpi-app.git /var/www/tpi/frontend-react

# 进入前端目录
cd /var/www/tpi/frontend-react

# 安装依赖
npm install

# 构建生产版本
npm run build
```

### 5.2 配置环境变量
```bash
# 创建生产环境变量文件
sudo nano /var/www/tpi/frontend-react/.env.production
```

添加必要的环境变量：
```
# REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_API_URL=http://localhost:5000/api  #本地部署

# 后端API地址
REACT_APP_API_URL=http://localhost:5000/api

# 应用名称
REACT_APP_NAME=Tobacco Price Intelligence

# 版本号
REACT_APP_VERSION=1.0.0

```

## 6. Web服务器配置（Nginx）

### 6.1 安装Nginx
```bash
# 安装Nginx
sudo apt install -y nginx

# 启动并启用Nginx服务
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 6.2 配置Nginx站点
```bash
# 创建站点配置文件
sudo nano /etc/nginx/sites-available/tpi
```

添加以下配置：
```nginx
server {
    listen 80;
    server_name zeroboss.top www.zeroboss.top;

    # React前端静态文件
    location / {
        root /var/www/tpi/frontend/build;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # Flask后端API
    location /api {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 安全头配置
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

启用站点：
```bash
# 创建符号链接启用站点
sudo ln -s /etc/nginx/sites-available/tpi /etc/nginx/sites-enabled/

# 测试Nginx配置
sudo nginx -t

# 重新加载Nginx
sudo systemctl reload nginx
```

## 7. SSL证书配置（Let's Encrypt）

### 7.1 安装Certbot
```bash
# 安装Certbot和Nginx插件
sudo apt install -y certbot python3-certbot-nginx
```

### 7.2 获取SSL证书
```bash
# 获取并安装证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 按照提示操作，选择重定向HTTP到HTTPS
```

### 7.3 配置自动续期
```bash
# 测试自动续期
sudo certbot renew --dry-run

# Certbot已自动创建cron任务，无需额外配置
```

## 8. 系统服务配置和开机自启

### 8.1 创建Flask应用服务
```bash
# 创建systemd服务文件
sudo nano /etc/systemd/system/tpi.service
```

添加以下配置：
```ini
[Unit]
Description=My Flask App
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/tpi
Environment=PATH=/var/www/tpi/venv/bin
ExecStart=/var/www/tpi/venv/bin/python app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

### 8.2 启动并启用服务
```bash
# 重新加载systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start tpi

# 设置开机自启
sudo systemctl enable tpi

# 检查服务状态
sudo systemctl status tpi
```

## 9. 监控和日志配置

### 9.1 配置日志轮转
```bash
# 创建日志轮转配置
sudo nano /etc/logrotate.d/tpi
```

添加以下配置：
```
/var/log/myapp/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    sharedscripts
    postrotate
        systemctl reload myapp
    endscript
}
```

### 9.2 查看系统日志
```bash
# 查看应用服务日志
sudo journalctl -u myapp -f

# 查看Nginx日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 10. 性能优化和安全加固

### 10.1 系统性能调优
```bash
# 调整文件描述符限制
echo "* soft nofile 65536" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 65536" | sudo tee -a /etc/security/limits.conf

# 调整内核参数
echo "net.core.somaxconn = 65535" | sudo tee -a /etc/sysctl.conf
echo "net.ipv4.tcp_max_syn_backlog = 65535" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### 10.2 安全加固措施
```bash
# 安装并配置fail2ban防止暴力破解
sudo apt install -y fail2ban

# 创建本地配置文件
sudo nano /etc/fail2ban/jail.local
```

添加以下配置：
```ini
[sshd]
enabled = true
port = 2222
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
```

启动fail2ban：
```bash
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

### 10.3 备份策略
```bash
# 创建备份脚本
sudo nano /usr/local/bin/backup-app.sh
```

添加以下内容：
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup"
APP_DIR="/var/www/myapp"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份应用文件
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz -C /var/www myapp

# 备份数据库
sudo -u postgres pg_dump appdb > $BACKUP_DIR/db_backup_$DATE.sql

# 删除7天前的备份
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
```

设置脚本权限并配置cron任务：
```bash
# 设置执行权限
sudo chmod +x /usr/local/bin/backup-app.sh

# 配置每日备份的cron任务
echo "0 2 * * * /usr/local/bin/backup-app.sh" | sudo crontab -
```

## 部署验证

完成所有步骤后，您可以通过以下方式验证部署：

1. 访问您的域名，确认前端页面正常加载
2. 访问API端点（如 https://yourdomain.com/api/health），确认后端服务正常
3. 检查SSL证书是否正确安装
4. 验证所有服务是否设置为开机自启
5. 测试日志记录功能

## 故障排除

如果遇到问题，请按以下步骤排查：

1. 检查服务状态：`sudo systemctl status myapp`
2. 查看服务日志：`sudo journalctl -u myapp -f`
3. 检查Nginx配置：`sudo nginx -t`
4. 查看Nginx错误日志：`sudo tail -f /var/log/nginx/error.log`
5. 验证数据库连接：`sudo -u postgres psql -d appdb`

通过遵循本指南，您应该能够成功在Ubuntu Server 24.04上部署完整的Web应用程序。