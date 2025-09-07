# Tobacco Price Intelligence 前端

卷烟价格监测系统的前端应用，基于React、TypeScript和Ant Design构建。

## 目录结构

```
frontend/
├── public/           # 静态资源文件
├── src/              # 源代码
│   ├── components/   # React组件
│   ├── pages/        # 页面组件
│   ├── services/     # API服务
│   ├── stores/       # 状态管理
│   ├── types/        # TypeScript类型定义
│   └── utils/        # 工具函数
├── .env              # 环境变量配置
├── vite.config.ts    # Vite配置文件
└── nginx.conf        # Nginx配置文件
```

## 开发环境运行

### 启动开发服务器

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

开发服务器将在 `http://localhost:5173` 上运行，并且可以通过局域网中的其他设备访问。

### 环境变量配置

在 `.env` 文件中配置环境变量：

```bash
# 开发环境API基础URL
VITE_API_BASE_URL=http://localhost:5000/api

# 生产环境API基础URL（根据实际部署情况修改）
VITE_API_BASE_URL_PROD=http://your-production-domain.com/api
```

## 生产环境部署

### 构建生产版本

```bash
# 构建生产版本
npm run build
```

构建后的文件将位于 `dist/` 目录中。

### 使用Nginx部署

1. 将 `dist/` 目录中的文件复制到Nginx的web根目录
2. 配置Nginx以支持React Router和API代理

示例Nginx配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 局域网访问配置

要使应用在局域网中可访问：

1. 确保Vite配置文件中设置了 `host: '0.0.0.0'`
2. 在防火墙中开放相应的端口（默认5173）
3. 其他设备可以通过 `http://your-machine-ip:5173` 访问

## API配置

前端应用通过REST API与后端服务通信。API端点配置在 `src/services/api.ts` 中。

默认情况下，API请求会发送到：
- 开发环境：`http://localhost:5000/api`
- 生产环境：根据环境变量或域名自动识别

## 技术栈

- React 18
- TypeScript
- Ant Design
- Vite
- Axios
- Zustand (状态管理)
- React Router
- AntV G2 (数据可视化)

## 浏览器兼容性

支持现代浏览器：
- Chrome 80+
- Firefox 74+
- Safari 14+
- Edge 80+

## 故障排除

### 无法访问开发服务器

1. 检查Vite配置中的host设置是否为 '0.0.0.0'
2. 确认防火墙没有阻止端口5173
3. 确保后端服务正在运行且可访问

### API请求失败

1. 检查API基础URL配置是否正确
2. 确认后端服务正在运行
3. 检查网络连接和防火墙设置
4. 查看浏览器控制台和后端日志以获取更多信息

### 构建失败

1. 确保所有依赖都已正确安装
2. 检查TypeScript类型错误
3. 查看构建日志以获取详细错误信息