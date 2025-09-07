# TPI 应用 Docker 部署指南

本项目包含完整的 Docker 部署方案，支持前后端分离架构的应用容器化部署。

## 目录结构

```
tpi/
├── backend/              # 后端Flask应用
├── frontend-react/       # 前端React应用
├── docker/               # Docker相关配置
│   └── init.sql          # 数据库初始化脚本
├── docker-compose.yml    # Docker Compose编排文件
└── .env                  # 环境变量配置文件
```

## 部署要求

- Docker Engine 20.10+
- Docker Compose 1.29+

## 部署步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd tpi
```

### 2. 配置环境变量

检查 `.env` 文件中的配置：

```env
# 数据库配置
DB_HOST=database
DB_PORT=5432
DB_USER=tpi_user
DB_PASSWORD=tpi_password_123456
DB_NAME=TPI

# JWT密钥
JWT_SECRET=tobacco_price_intelligence_secret_2024

# 服务器配置
PORT=5000
NODE_ENV=development
```

### 3. 构建并启动服务

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps
```

### 4. 访问应用

- 前端应用: http://localhost
- 后端API: http://localhost:5000
- 数据库: localhost:5432

## 服务说明

### 前端服务 (frontend)
- 基于 React + Vite 构建
- 使用 Nginx 作为 Web 服务器
- 包含反向代理配置，API 请求转发到后端服务

### 后端服务 (backend)
- 基于 Python Flask 框架
- 使用 Gunicorn 作为生产级 WSGI 服务器
- 连接 PostgreSQL 数据库

### 数据库服务 (database)
- 使用 PostgreSQL 15-alpine 镜像
- 数据持久化存储
- 自动执行初始化脚本

## 管理命令

```bash
# 停止所有服务
docker-compose down

# 查看日志
docker-compose logs -f

# 重新构建服务
docker-compose build

# 进入数据库容器
docker-compose exec database psql -U tpi_user -d TPI
```

## 数据持久化

PostgreSQL 数据存储在 Docker 卷中，即使容器被删除，数据也会保留。

## 环境变量

所有敏感配置都通过环境变量管理，避免硬编码在代码中。

## 安全配置

1. 数据库不直接对外暴露端口（仅在内部网络可访问）
2. 使用非 root 用户运行应用容器
3. 环境变量通过 `.env` 文件管理

## 性能优化

1. 多阶段构建减小镜像大小
2. 合理使用 `.dockerignore` 排除不必要的文件
3. 后端使用 Gunicorn 提高并发处理能力

## 故障排除

### 常见问题

1. **端口冲突**: 修改 `docker-compose.yml` 中的端口映射
2. **权限问题**: 确保 Docker 有足够权限访问项目目录
3. **构建失败**: 检查网络连接和依赖包版本

### 查看日志

```bash
# 查看所有服务日志
docker-compose logs

# 查看特定服务日志
docker-compose logs backend
```
