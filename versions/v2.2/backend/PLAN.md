# 高性能Ubuntu Server 24部署方案

## 项目概述
本方案旨在为Ubuntu Server 24提供一套完整的高性能部署配置，涵盖系统优化、数据库优化、Web服务器优化、应用服务器优化、缓存策略、负载均衡、监控工具和安全加固等方面。

## 部署架构
```
[客户端] -> [负载均衡器(可选)] -> [Web服务器(Nginx)] -> [应用服务器(Gunicorn/uWSGI)] 
                                                              -> [缓存(Redis/Memcached)]
                                                              -> [数据库(PostgreSQL)]
```

## 详细配置方案

### 1. 系统优化配置

#### 1.1 内核参数调优
编辑 `/etc/sysctl.conf` 文件，添加以下参数：

```bash
# 网络优化
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 5000
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
net.ipv4.tcp_wmem = 4096 65536 16777216
net.ipv4.tcp_rmem = 4096 65536 16777216
net.ipv4.tcp_max_syn_backlog = 65535
net.ipv4.tcp_fin_timeout = 10
net.ipv4.tcp_keepalive_time = 1200
net.ipv4.tcp_max_tw_buckets = 5000
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_syncookies = 1

# 文件系统优化
fs.file-max = 1000000
fs.nr_open = 1000000

# 内存优化
vm.swappiness = 1
vm.dirty_ratio = 15
vm.dirty_background_ratio = 5
vm.dirty_expire_centisecs = 2000
vm.dirty_writeback_centisecs = 100
```

应用配置：
```bash
sudo sysctl -p
```

#### 1.2 文件系统优化
使用ext4或xfs文件系统，并挂载时添加优化参数：

编辑 `/etc/fstab`：
```bash
/dev/sda1 / ext4 defaults,noatime,nodiratime,data=ordered 0 1
```

#### 1.3 系统资源限制优化
编辑 `/etc/security/limits.conf`：
```bash
* soft nofile 1000000
* hard nofile 1000000
* soft nproc 65535
* hard nproc 65535
```

### 2. PostgreSQL高性能配置

#### 2.1 安装PostgreSQL
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

#### 2.2 优化配置
编辑 `/etc/postgresql/16/main/postgresql.conf`：

```conf
# 内存相关配置
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB

# 连接相关配置
max_connections = 200
superuser_reserved_connections = 3

# WAL配置
wal_buffers = 16MB
checkpoint_completion_target = 0.9
checkpoint_segments = 32

# 查询优化
random_page_cost = 1.1
seq_page_cost = 1.0
effective_io_concurrency = 200

# 日志配置
log_min_duration_statement = 1000
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_checkpoints = on
log_connections = on
log_disconnections = on
log_lock_waits = on
```

重启PostgreSQL：
```bash
sudo systemctl restart postgresql
```

### 3. Nginx高性能配置

#### 3.1 安装Nginx
```bash
sudo apt install nginx
```

#### 3.2 优化配置
编辑 `/etc/nginx/nginx.conf`：

```nginx
user www-data;
worker_processes auto;
worker_rlimit_nofile 100000;

events {
    worker_connections 4096;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # 日志格式
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log;

    # 基本优化
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 30;
    keepalive_requests 1000;
    types_hash_max_size 2048;

    # Gzip压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # 缓冲区优化
    client_body_buffer_size 128k;
    client_max_body_size 10m;
    client_header_buffer_size 1k;
    large_client_header_buffers 4 4k;
    output_buffers 1 32k;
    postpone_output 1460;

    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}
```

重启Nginx：
```bash
sudo systemctl restart nginx
```

### 4. Gunicorn/uWSGI高性能配置

#### 4.1 Gunicorn配置示例
创建配置文件 `gunicorn.conf.py`：

```python
# 网络相关
bind = "127.0.0.1:8000"
backlog = 2048

# 工作进程相关
workers = 4
worker_class = "sync"
worker_connections = 1000
timeout = 30
keepalive = 2

# 进程管理
max_requests = 1000
max_requests_jitter = 100
preload_app = True

# 日志
accesslog = "/var/log/gunicorn/access.log"
errorlog = "/var/log/gunicorn/error.log"
loglevel = "info"
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s"'

# 性能优化
preload_app = True
worker_tmp_dir = "/dev/shm"
```

启动命令：
```bash
gunicorn -c gunicorn.conf.py myapp:app
```

#### 4.2 uWSGI配置示例
创建配置文件 `uwsgi.ini`：

```ini
[uwsgi]
# 应用配置
module = myapp:app
callable = app

# 进程相关
processes = 4
threads = 2
enable-threads = true

# 网络相关
socket = 127.0.0.1:8001
protocol = http
master = true
vacuum = true

# 性能优化
buffer-size = 65536
listen = 1024
max-requests = 1000
max-requests-delta = 100
reload-mercy = 8
worker-reload-mercy = 8

# 日志
logto = /var/log/uwsgi/app.log
disable-logging = true

# 安全
die-on-term = true
```

启动命令：
```bash
uwsgi --ini uwsgi.ini
```

### 5. 缓存策略

#### 5.1 Redis高性能配置
安装Redis：
```bash
sudo apt install redis-server
```

编辑 `/etc/redis/redis.conf`：

```conf
# 网络配置
bind 127.0.0.1
port 6379
timeout 0
tcp-keepalive 0

# 性能优化
maxmemory 256mb
maxmemory-policy allkeys-lru
tcp-backlog 65535
databases 16

# 持久化配置
save 900 1
save 300 10
save 60 10000

# 日志配置
loglevel notice
logfile /var/log/redis/redis-server.log

# 安全配置
protected-mode yes
```

重启Redis：
```bash
sudo systemctl restart redis
```

#### 5.2 Memcached配置
安装Memcached：
```bash
sudo apt install memcached
```

编辑 `/etc/memcached.conf`：

```conf
-d
logfile /var/log/memcached.log
-m 256
-p 11211
-u memcache
-l 127.0.0.1
-c 1024
```

重启Memcached：
```bash
sudo systemctl restart memcached
```

### 6. 负载均衡配置（可选）

#### 6.1 HAProxy配置
安装HAProxy：
```bash
sudo apt install haproxy
```

编辑 `/etc/haproxy/haproxy.cfg`：

```haproxy
global
    log /dev/log local0
    log /dev/log local1 notice
    chroot /var/lib/haproxy
    stats socket /run/haproxy/admin.sock mode 660 level admin expose-fd listeners
    stats timeout 30s
    user haproxy
    group haproxy
    daemon

    # Default SSL material locations
    ca-base /etc/ssl/certs
    crt-base /etc/ssl/private

    # See: https://ssl-config.mozilla.org/#server=haproxy&server-version=2.0.3&config=intermediate
    ssl-default-bind-ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384
    ssl-default-bind-ciphersuites TLS_AES_128_GCM_SHA256:TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256
    ssl-default-bind-options ssl-min-ver TLSv1.2 no-tls-tickets

defaults
    log global
    mode http
    option httplog
    option dontlognull
    timeout connect 5000
    timeout client 50000
    timeout server 50000
    errorfile 400 /etc/haproxy/errors/400.http
    errorfile 403 /etc/haproxy/errors/403.http
    errorfile 408 /etc/haproxy/errors/408.http
    errorfile 500 /etc/haproxy/errors/500.http
    errorfile 502 /etc/haproxy/errors/502.http
    errorfile 503 /etc/haproxy/errors/503.http
    errorfile 504 /etc/haproxy/errors/504.http

frontend http_front
    bind *:80
    stats uri /haproxy?stats
    default_backend http_back

backend http_back
    balance roundrobin
    server web1 127.0.0.1:8000 check
    server web2 127.0.0.1:8001 check
```

重启HAProxy：
```bash
sudo systemctl restart haproxy
```

### 7. 监控和性能调优工具

#### 7.1 安装监控工具
```bash
# htop - 系统监控
sudo apt install htop

# iotop - 磁盘IO监控
sudo apt install iotop

# iftop - 网络流量监控
sudo apt install iftop

# sysstat - 系统性能工具
sudo apt install sysstat

# netdata - 实时性能监控
sudo apt install netdata
```

#### 7.2 启用系统性能监控
```bash
# 启用sysstat数据收集
sudo systemctl enable sysstat
sudo systemctl start sysstat
```

#### 7.3 应用性能监控
配置应用日志轮转，编辑 `/etc/logrotate.d/myapp`：
```conf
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

### 8. 安全加固措施

#### 8.1 防火墙配置
```bash
# 启用UFW防火墙
sudo ufw enable

# 允许SSH
sudo ufw allow ssh

# 允许HTTP和HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 允许特定端口（根据实际需要）
sudo ufw allow 5432  # PostgreSQL
sudo ufw allow 6379  # Redis
```

#### 8.2 SSH安全加固
编辑 `/etc/ssh/sshd_config`：
```conf
Port 22
Protocol 2
HostKey /etc/ssh/ssh_host_rsa_key
HostKey /etc/ssh/ssh_host_ecdsa_key
HostKey /etc/ssh/ssh_host_ed25519_key

# 安全强化
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys
PermitEmptyPasswords no
ChallengeResponseAuthentication no
UsePAM yes
X11Forwarding no
PrintMotd no
TCPKeepAlive yes
UsePrivilegeSeparation yes
Subsystem sftp /usr/lib/openssh/sftp-server

# 超时设置
ClientAliveInterval 300
ClientAliveCountMax 2
```

重启SSH服务：
```bash
sudo systemctl restart ssh
```

#### 8.3 应用安全配置
- 使用环境变量存储敏感信息
- 定期更新系统和应用依赖
- 启用HTTPS
- 配置适当的文件权限

### 9. 自动化部署脚本

#### 9.1 系统初始化脚本
创建 `init-server.sh`：

```bash
#!/bin/bash

# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装基础工具
sudo apt install -y curl wget git htop iotop iftop sysstat

# 系统优化
echo "net.core.somaxconn = 65535" | sudo tee -a /etc/sysctl.conf
echo "fs.file-max = 1000000" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p

# 设置文件限制
echo "* soft nofile 1000000" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 1000000" | sudo tee -a /etc/security/limits.conf

echo "系统初始化完成"
```

#### 9.2 应用部署脚本
创建 `deploy-app.sh`：

```bash
#!/bin/bash

APP_NAME="myapp"
APP_USER="www-data"
APP_DIR="/var/www/$APP_NAME"

# 创建应用目录
sudo mkdir -p $APP_DIR
sudo chown $APP_USER:$APP_USER $APP_DIR

# 安装Python虚拟环境
sudo apt install -y python3-venv
python3 -m venv $APP_DIR/venv
source $APP_DIR/venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置Gunicorn服务
sudo tee /etc/systemd/system/$APP_NAME.service > /dev/null <<EOF
[Unit]
Description=$APP_NAME
After=network.target

[Service]
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_DIR
ExecStart=$APP_DIR/venv/bin/gunicorn -c gunicorn.conf.py app:app
ExecReload=/bin/kill -s HUP \$MAINPID
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# 启动服务
sudo systemctl daemon-reload
sudo systemctl enable $APP_NAME
sudo systemctl start $APP_NAME

echo "应用部署完成"
```

#### 9.3 数据库初始化脚本
创建 `init-db.sh`：

```bash
#!/bin/bash

DB_NAME="myapp"
DB_USER="myapp_user"
DB_PASSWORD="secure_password"

# 创建数据库和用户
sudo -u postgres psql <<EOF
CREATE DATABASE $DB_NAME;
CREATE USER $DB_USER WITH ENCRYPTED PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER USER $DB_USER CREATEDB;
EOF

echo "数据库初始化完成"
```

## 部署步骤总结

1. 运行系统初始化脚本
2. 配置系统优化参数
3. 安装和配置数据库
4. 安装和配置Web服务器
5. 部署应用和配置应用服务器
6. 配置缓存系统
7. 设置监控和日志
8. 配置安全措施
9. 测试部署

## 性能测试建议

1. 使用ab或wrk进行压力测试
2. 监控系统资源使用情况
3. 调整配置参数以优化性能
4. 定期审查和更新配置