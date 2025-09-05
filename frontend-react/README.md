# TPI React v2.0 开发环境配置指南

## 快速启动

### 1. 启动开发服务器
```bash
cd /k/vscode/TPI/frontend-react
npm run dev
```
访问：http://localhost:5173

### 2. 启动后端API服务器
```bash
cd /k/vscode/TPI/backend
python app.py
```
默认端口：5000

## 项目结构说明

```
frontend-react/
├── src/
│   ├── components/           # 公共组件
│   │   ├── common/          # Button, Card等基础组件
│   │   ├── layout/          # Layout, MainSider, MainHeader
│   │   └── charts/          # 图表组件(待开发)
│   ├── pages/               # 页面组件
│   │   ├── Dashboard/       # 仪表盘
│   │   ├── Products/        # 产品管理
│   │   ├── PriceIndex/      # 价格指数
│   │   └── Admin/           # 系统管理
│   ├── hooks/               # 自定义Hooks
│   │   ├── useProducts.ts   # 产品相关API
│   │   └── useDashboard.ts  # 仪表盘数据
│   ├── services/            # API服务层
│   │   ├── api.ts          # 基础API客户端
│   │   └── productService.ts # 产品服务
│   ├── stores/              # 状态管理
│   │   ├── appStore.ts     # 全局状态
│   │   └── productStore.ts # 产品状态
│   ├── types/               # TypeScript类型
│   └── styles/              # 全局样式
├── package.json
└── README.md
```

## 技术栈

- **React 18** + **TypeScript**
- **Vite** (构建工具)
- **Ant Design 5** (UI组件库)
- **Zustand** (状态管理)
- **React Query** (服务端状态管理)
- **React Router** (路由管理)
- **styled-components** (CSS-in-JS)
- **ECharts** (图表库)

## 开发状态

### ✅ 已完成
- [x] 基础项目结构
- [x] TypeScript类型定义
- [x] 状态管理架构(Zustand + React Query)
- [x] API服务层封装
- [x] 基础组件库(Button, Card, Layout)
- [x] 路由配置
- [x] 主题系统(明/暗主题切换)
- [x] 仪表盘页面(基础版本)
- [x] 布局组件(Sider, Header)

### 🚧 开发中
- [ ] 产品管理页面
- [ ] 价格走势图表组件
- [ ] 价格指数分析页面
- [ ] 产品搜索和筛选功能
- [ ] 数据可视化组件

### 📋 待开发
- [ ] 用户认证系统
- [ ] 产品CRUD操作
- [ ] 批量编辑功能
- [ ] 数据导入导出
- [ ] 移动端适配
- [ ] 国际化支持

## API兼容性

React前端完全兼容现有Flask后端API：
- 自动环境识别(localhost/192.168.1.68/zeroboss.top)
- 保持现有API接口格式
- 数据转换层处理格式差异
- 错误处理和重试机制

## 开发规范

### 组件命名
- 使用PascalCase命名组件
- 组件文件名与组件名一致
- 使用index.ts作为模块导出入口

### 样式规范
- 使用styled-components编写组件样式
- 全局样式放在styles/global.css
- 主题变量使用Ant Design token系统

### 状态管理
- 全局状态使用Zustand
- 服务端状态使用React Query
- 组件内状态使用useState

## 版本历史

- **v2.0.0-alpha**: 基础架构搭建完成
- **v1.2**: vanilla JS版本(动态背景系统)
- **v1.1**: 初始功能版本
- **v1.0**: 项目原始版本

## 下一步计划

1. **Week 3-4**: 核心页面开发
   - 完整的产品管理页面
   - ECharts图表集成
   - 数据筛选和搜索功能

2. **Week 5-6**: 高级功能
   - 产品编辑表单
   - 价格指数分析
   - 动态背景迁移

3. **Week 7-8**: 优化部署
   - 性能优化
   - 测试完善
   - 生产环境部署
