#!/bin/bash

# TPI 完整项目一键部署脚本 (Ubuntu)
# 此脚本将从Git克隆代码、安装系统依赖、部署前端和后端，并配置系统服务

set -e  # 遇到错误时退出

# 默认配置
DEFAULT_REPO_URL="https://github.com/your-username/tpi.git"
DEFAULT_BRANCH="main"
DEFAULT_INSTALL_DIR="/var/www/tpi"

# 显示使用说明
show_usage() {
    echo "TPI 一键部署脚本"
    echo "用法: $0 [选项]"
    echo
    echo "选项:"
    echo "  -r, --repo URL     Git仓库URL (默认: $DEFAULT_REPO_URL)"
    echo "  -b, --branch NAME  Git分支名称 (默认: $DEFAULT_BRANCH)"
    echo "  -d, --dir PATH     安装目录 (默认: $DEFAULT_INSTALL_DIR)"
    echo "  -h, --help         显示此帮助信息"
    echo
    echo "示例:"
    echo "  $0"
    echo "  $0 -r https://github.com/your-org/tpi.git -b develop"
    echo "  $0 --repo https://github.com/your-org/tpi.git --dir /opt/tpi"
}

# 解析命令行参数
parse_args() {
    REPO_URL="$DEFAULT_REPO_URL"
    BRANCH="$DEFAULT_BRANCH"
    INSTALL_DIR="$DEFAULT_INSTALL_DIR"
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -r|--repo)
                REPO_URL="$2"
                shift 2
                ;;
            -b|--branch)
                BRANCH="$2"
                shift 2
                ;;
            -d|--dir)
                INSTALL_DIR="$2"
                shift 2
                ;;
            -h|--help)
                show_usage
                exit 0
                ;;
            *)
                echo "未知选项: $1"
                show_usage
                exit 1
                ;;
        esac
    done
}

# 克隆Git仓库
clone_repository() {
    log "克隆Git仓库: $REPO_URL (分支: $BRANCH)"
    
    # 检查目标目录是否存在
    if [ -d "$INSTALL_DIR" ]; then
        warn "安装目录 $INSTALL_DIR 已存在"
        read -p "是否删除并重新克隆? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            sudo rm -rf "$INSTALL_DIR"
        else
            log "使用现有目录内容"
            cd "$INSTALL_DIR"
            return
        fi
    fi
    
    # 创建安装目录的父目录
    sudo mkdir -p "$(dirname "$INSTALL_DIR")"
    
    # 克隆仓库
    if ! git clone -b "$BRANCH" "$REPO_URL" "$INSTALL_DIR"; then
        error "克隆仓库失败"
        exit 1
    fi
    
    # 更改目录所有者
    sudo chown -R $USER:$USER "$INSTALL_DIR"
    
    # 进入项目目录
    cd "$INSTALL_DIR"
    
    success "仓库克隆完成"
}

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

success() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

# 检查是否以root权限运行
check_root() {
    if [[ $EUID -eq 0 ]]; then
        warn "检测到以root用户运行，建议使用普通用户运行此脚本"
        read -p "是否继续以root用户运行? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

# 检查Ubuntu版本
check_ubuntu_version() {
    if ! command -v lsb_release &> /dev/null; then
        error "无法检测Ubuntu版本，请确保在Ubuntu系统上运行此脚本"
        exit 1
    fi
    
    UBUNTU_VERSION=$(lsb_release -rs)
    log "检测到Ubuntu版本: $UBUNTU_VERSION"
    
    if [[ ! "$UBUNTU_VERSION" =~ ^(20\.04|22\.04|24\.04)$ ]]; then
        warn "检测到非官方支持的Ubuntu版本，脚本可能无法正常工作"
    fi
}

# 更新系统包
update_system() {
    log "更新系统包..."
    sudo apt update
}

# 安装系统依赖
install_system_dependencies() {
    log "安装系统依赖..."
    sudo apt install -y \
        curl \
        wget \
        git \
        build-essential \
        python3 \
        python3-pip \
        python3-venv \
        nodejs \
        npm \
        nginx \
        mysql-client \
        mysql-server
    
    # 检查Node.js版本，如果太旧则安装最新版本
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version | cut -d'.' -f1 | cut -d'v' -f2)
        if [ "$NODE_VERSION" -lt "16" ]; then
            warn "Node.js版本过旧 ($NODE_VERSION)，安装最新版本..."
            curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
            sudo apt-get install -y nodejs
        fi
    else
        log "安装Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
}

# 启动MySQL服务
start_mysql() {
    log "启动MySQL服务..."
    sudo service mysql start
    
    # 检查MySQL是否正在运行
    if ! sudo service mysql status | grep -q "active (running)"; then
        error "MySQL服务启动失败"
        exit 1
    fi
    
    success "MySQL服务已启动"
}

# 配置MySQL数据库
setup_mysql_database() {
    log "配置MySQL数据库..."
    
    # 检查tpi数据库是否存在
    if ! mysql -u root -e "USE tpi" &> /dev/null; then
        log "创建tpi数据库..."
        mysql -u root -e "CREATE DATABASE IF NOT EXISTS tpi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    else
        log "tpi数据库已存在"
    fi
    
    # 创建数据库用户
    log "创建数据库用户..."
    mysql -u root -e "CREATE USER IF NOT EXISTS 'zeroboss'@'localhost' IDENTIFIED BY 'zhongbo8';"
    mysql -u root -e "GRANT ALL PRIVILEGES ON tpi.* TO 'zeroboss'@'localhost';"
    mysql -u root -e "FLUSH PRIVILEGES;"
    
    # 初始化表结构
    if [ -f "config/init.sql" ]; then
        log "初始化数据库表结构..."
        mysql -u zeroboss -pzhongbo8 tpi < config/init.sql
        success "数据库初始化完成"
    else
        warn "未找到数据库初始化脚本 config/init.sql"
    fi
}

# 部署后端应用
deploy_backend() {
    log "部署后端应用..."
    
    cd backend
    
    # 创建虚拟环境
    if [ ! -d "venv" ]; then
        log "创建Python虚拟环境..."
        python3 -m venv venv
    fi
    
    # 激活虚拟环境
    source venv/bin/activate
    
    # 升级pip
    pip install --upgrade pip
    
    # 安装Python依赖
    if [ -f "requirements.txt" ]; then
        log "安装Python依赖..."
        pip install -r requirements.txt
    else
        error "未找到后端依赖文件 requirements.txt"
        exit 1
    fi
    
    # 创建环境变量文件
    if [ ! -f ".env" ]; then
        log "创建后端环境变量文件..."
        cat > .env << EOF
DB_HOST=localhost
DB_PORT=3306
DB_NAME=tpi
DB_USER=zeroboss
DB_PASSWORD=zhongbo8
FLASK_APP=app.py
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
HOST=0.0.0.0
EOF
    fi
    
    # 测试后端应用
    log "测试后端应用..."
    python app.py &
    BACKEND_PID=$!
    sleep 5
    
    if kill -0 $BACKEND_PID 2>/dev/null; then
        log "后端应用测试成功"
        kill $BACKEND_PID
    else
        error "后端应用启动失败"
        exit 1
    fi
    
    cd ..
    success "后端应用部署完成"
}

# 部署前端应用
deploy_frontend() {
    log "部署前端应用..."
    
    cd frontend
    
    # 安装前端依赖
    log "安装前端依赖..."
    npm install
    
    # 构建生产版本
    log "构建前端生产版本..."
    npm run build
    
    # 检查构建结果
    if [ ! -d "dist" ] || [ ! -f "dist/index.html" ]; then
        error "前端构建失败，未找到dist/index.html文件"
        exit 1
    fi
    
    # 创建环境变量文件
    if [ ! -f ".env" ]; then
        log "创建前端环境变量文件..."
        cat > .env << EOF
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_BASE_URL_PROD=/api
VITE_APP_NAME=Tobacco Price Intelligence
VITE_APP_VERSION=2.2
VITE_ENV=production
EOF
    fi
    
    cd ..
    success "前端应用部署完成"
}

# 配置Nginx
configure_nginx() {
    log "配置Nginx..."
    
    # 创建Nginx配置文件
    sudo tee /etc/nginx/sites-available/tpi << 'EOF'
server {
    listen 80;
    server_name localhost;
    
    # 前端静态文件
    location / {
        root /var/www/tpi/frontend/dist;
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
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
    
    # 健康检查
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF
    
    # 启用站点
    sudo ln -sf /etc/nginx/sites-available/tpi /etc/nginx/sites-enabled/
    
    # 删除默认站点
    sudo rm -f /etc/nginx/sites-enabled/default
    
    # 测试Nginx配置
    if sudo nginx -t; then
        log "Nginx配置测试通过"
        sudo systemctl reload nginx
        success "Nginx配置完成"
    else
        error "Nginx配置测试失败"
        exit 1
    fi
}

# 配置系统服务
configure_systemd_services() {
    log "配置系统服务..."
    
    # 创建后端服务
    sudo tee /etc/systemd/system/tpi-backend.service << 'EOF'
[Unit]
Description=TPI Backend Service
After=network.target mysql.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/var/www/tpi/backend
Environment=PATH=/var/www/tpi/backend/venv/bin
ExecStart=/var/www/tpi/backend/venv/bin/python app.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
    
    # 创建前端服务（如果需要单独运行）
    sudo tee /etc/systemd/system/tpi-frontend.service << 'EOF'
[Unit]
Description=TPI Frontend Service
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/var/www/tpi/frontend
ExecStart=/var/www/tpi/frontend/node_modules/.bin/vite preview --host 0.0.0.0 --port 3000
Environment=PATH=/usr/bin:/usr/local/bin
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
    
    # 重新加载systemd配置
    sudo systemctl daemon-reload
    
    success "系统服务配置完成"
}

# 设置文件权限
set_permissions() {
    log "设置文件权限..."
    
    # 创建项目目录
    sudo mkdir -p /var/www/tpi
    
    # 复制项目文件
    sudo cp -r ./* /var/www/tpi/
    
    # 设置权限
    sudo chown -R www-data:www-data /var/www/tpi
    sudo chmod -R 755 /var/www/tpi
    
    # 特殊权限设置
    sudo chmod +x /var/www/tpi/deploy.sh
    sudo chmod +x /var/www/tpi/frontend/deploy.sh
    sudo chmod +x /var/www/tpi/frontend/simple-server.js
    
    success "文件权限设置完成"
}

# 启动服务
start_services() {
    log "启动服务..."
    
    # 启动后端服务
    sudo systemctl enable tpi-backend.service
    sudo systemctl start tpi-backend.service
    
    # 检查后端服务状态
    if sudo systemctl is-active --quiet tpi-backend.service; then
        success "后端服务已启动"
    else
        error "后端服务启动失败"
        sudo systemctl status tpi-backend.service
        exit 1
    fi
    
    # 重启Nginx
    sudo systemctl restart nginx
    
    success "所有服务已启动"
}

# 显示部署完成信息
show_completion_info() {
    echo
    success "==========================================="
    success "🎉 TPI项目部署完成!"
    success "==========================================="
    echo
    log "访问地址:"
    log "  - 应用程序: http://your-server-ip"
    log "  - 健康检查: http://your-server-ip/health"
    log "  - 后端API: http://your-server-ip/api/"
    echo
    log "管理命令:"
    log "  - 查看后端服务状态: sudo systemctl status tpi-backend"
    log "  - 重启后端服务: sudo systemctl restart tpi-backend"
    log "  - 查看后端日志: sudo journalctl -u tpi-backend -f"
    log "  - 重启Nginx: sudo systemctl restart nginx"
    echo
    log "项目文件位置: /var/www/tpi"
    echo
    success "部署成功完成!"
}

# 主函数
main() {
    echo
    success "==========================================="
    success "🚀 开始部署 TPI 项目"
    success "==========================================="
    echo
    
    # 解析命令行参数
    parse_args "$@"
    
    # 克隆Git仓库
    clone_repository
    
    # 检查权限
    check_root
    
    # 检查系统版本
    check_ubuntu_version
    
    # 更新系统
    update_system
    
    # 安装依赖
    install_system_dependencies
    
    # 启动MySQL
    start_mysql
    
    # 配置数据库
    setup_mysql_database
    
    # 部署后端
    deploy_backend
    
    # 部署前端
    deploy_frontend
    
    # 配置Nginx
    configure_nginx
    
    # 配置系统服务
    configure_systemd_services
    
    # 设置权限
    set_permissions
    
    # 启动服务
    start_services
    
    # 显示完成信息
    show_completion_info
}

# 运行主函数
main "$@"