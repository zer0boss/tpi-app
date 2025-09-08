# 🚀 部署一致性规范指南

为确保开发、测试、生产环境的一致性，避免因环境差异导致的部署问题，特制定本规范。

## 🎯 目标

实现"一次配置，终身省心"的部署体验，确保代码在不同环境中表现一致。

## 📋 规范要求

### 1. API请求规范

#### 1.1 必须使用相对路径
所有前端API请求必须使用相对路径，以`/api`开头：
```javascript
// ✅ 正确写法
axios.get('/api/dashboard')
fetch('/api/products')

// ❌ 错误写法
axios.get('http://localhost:5000/api/dashboard')
fetch('http://192.168.1.239:5000/api/products')
```

#### 1.2 统一API服务封装
所有API调用必须通过统一的API服务封装：
```javascript
// api.ts
const API_BASE_URL = '/api'
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // ...
})
```

### 2. 环境配置规范

#### 2.1 开发环境配置
开发环境通过开发服务器代理处理API请求：

**Vite配置示例** (`vite.config.ts`)：
```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
})
```

#### 2.2 生产环境配置
生产环境通过Nginx反向代理处理API请求：

**Nginx配置示例**：
```nginx
server {
    listen 80;
    
    # 前端静态文件
    location / {
        root /var/www/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # API代理到后端服务
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. 环境变量规范

#### 3.1 环境变量使用
环境特定配置应通过环境变量管理：

**前端环境变量** (`.env`)：
```env
# 开发环境API基础URL
VITE_API_BASE_URL=/api

# 生产环境API基础URL
VITE_API_BASE_URL_PROD=/api
```

#### 3.2 后端环境变量
```env
# 服务器配置
PORT=5000
FLASK_DEBUG=True

# 数据库配置
DB_HOST=192.168.1.239
DB_PORT=3306
```

### 4. CORS配置规范

#### 4.1 后端CORS设置
后端需正确配置CORS以支持不同环境的源请求：

```python
# Flask CORS配置示例
CORS(app, origins=[
    'http://localhost:5173',  # Vite开发服务器
    'http://localhost:3000',  # Node.js开发服务器
    'http://localhost',       # 生产环境
    'http://127.0.0.1',      # 生产环境(IP)
    '*'                       # 其他源
], supports_credentials=True)
```

### 5. 测试验证规范

#### 5.1 本地测试
确保在本地开发环境中能正常访问API：
```bash
# 启动后端服务
cd backend
python app.py

# 启动前端开发服务器
cd frontend
npm run dev

# 验证API访问
curl http://localhost:5173/api/dashboard
```

#### 5.2 生产测试
部署后验证生产环境的API访问正常：
```bash
# 验证生产环境API
curl http://your-domain.com/api/dashboard
```

## 🔧 常见问题及解决方案

### 问题1: 前端无法连接后端
**原因**: 前端代码中使用了硬编码的完整URL
**解决方案**: 统一使用相对路径`/api`，通过代理处理

### 问题2: CORS错误
**原因**: 后端CORS配置不正确
**解决方案**: 正确配置CORS允许的源列表

### 问题3: Nginx代理不生效
**原因**: Nginx配置路径不匹配
**解决方案**: 确保Nginx配置中的路径与前端请求路径一致

## ✅ 检查清单

部署前请检查以下项目：

- [ ] 前端所有API请求使用相对路径`/api`
- [ ] 前端未硬编码任何环境特定的完整URL
- [ ] Vite开发环境代理配置正确
- [ ] Nginx生产环境代理配置正确
- [ ] 后端CORS配置支持所有需要的源
- [ ] 环境变量配置正确
- [ ] 本地测试通过
- [ ] 生产环境测试通过

## 📚 相关文档

- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - 完整部署指南
- [ENV_CONFIG.md](ENV_CONFIG.md) - 环境配置说明
- [Nginx配置最佳实践](https://nginx.org/en/docs/beginners_guide.html)

---
遵循本规范可确保开发、测试、生产环境的一致性，避免因环境差异导致的部署问题。