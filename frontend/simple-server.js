const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// 启用CORS
app.use(cors());

// 解析JSON请求体
app.use(express.json());

// 检查dist目录是否存在
const distPath = path.join(__dirname, 'dist');
const fs = require('fs');

if (!fs.existsSync(distPath)) {
  console.warn('⚠️  警告: dist目录不存在，请运行 "npm run build" 来构建项目');
}

// 静态文件服务 - 添加更详细的配置
app.use(express.static(distPath, {
  index: 'index.html',
  maxAge: '1d',
  etag: true,
  redirect: false
}));

// 添加favicon.ico支持
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// 添加构建检查端点
app.get('/build-check', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  const exists = fs.existsSync(indexPath);
  res.json({
    buildExists: exists,
    distPath: distPath,
    indexPath: indexPath,
    files: exists ? fs.readdirSync(distPath) : []
  });
});

// API代理到后端服务
const { createProxyMiddleware } = require('http-proxy-middleware');

app.use('/api', createProxyMiddleware({
  target: process.env.API_URL || 'http://localhost:5000',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/api'
  }
}));

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// SPA路由支持
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// 404错误处理
app.use((req, res, next) => {
  res.status(404).json({ 
    error: 'Not Found', 
    message: `Cannot ${req.method} ${req.url}`,
    timestamp: new Date().toISOString()
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📱 Frontend: http://localhost:${PORT}`);
  console.log(`🔌 Backend API: ${process.env.API_URL || 'http://localhost:5000'}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});