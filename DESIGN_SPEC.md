# TPI 设计规范文档 (DESIGN_SPEC.md)

## 1. 设计概述

### 1.1 设计理念
TobaccoPrice Intelligence (TPI) 采用现代化B2B产品设计理念，追求**专业、高效、易用**的用户体验。设计风格突出数据可视化的清晰性和商务场景的专业性，确保用户能够快速获取准确的价格信息。

### 1.2 设计目标
- **专业性**: 体现卷烟行业的商务特色和专业水准
- **数据驱动**: 突出价格数据的展示和分析功能
- **响应式**: 适配PC端、平板和移动端多种设备
- **一致性**: 保持界面元素和交互行为的统一性

### 1.3 目标用户
- **管理员**: 系统管理员，需要高效的管理界面
- **普通用户**: 卷烟行业从业者，注重数据查询的便捷性

## 2. 设计原则

### 2.1 核心设计原则

#### 2.1.1 数据优先 (Data First)
- 重要数据信息优先展示，减少视觉干扰
- 使用清晰的层次结构组织信息
- 关键数据通过颜色和字体突出显示

#### 2.1.2 高效交互 (Efficient Interaction)
- 减少用户操作步骤，提供快捷方式
- 智能搜索和筛选功能
- 常用功能易于访问

#### 2.1.3 一致性 (Consistency)
- 统一的颜色体系和排版规范
- 一致的交互模式和组件行为
- 规范化的图标和按钮样式

#### 2.1.4 响应式设计 (Responsive Design)
- 移动优先的设计思路
- 弹性布局适配不同屏幕尺寸
- 触控友好的交互元素

## 3. 视觉设计规范

### 3.1 颜色系统

#### 3.1.1 主色调 (Primary Colors)
```css
/* 主品牌色 - 深蓝色系 */
--primary-color: #1890ff;        /* Ant Design主色 */
--primary-dark: #096dd9;         /* 主色深色变体 */
--primary-light: #40a9ff;        /* 主色浅色变体 */
--primary-bg: #f0f5ff;           /* 主色背景色 */

/* 辅助色 - 商务灰色系 */
--secondary-color: #595959;      /* 二级文字色 */
--secondary-light: #8c8c8c;      /* 三级文字色 */
--secondary-bg: #fafafa;         /* 辅助背景色 */
```

#### 3.1.2 功能色彩 (Functional Colors)
```css
/* 成功色 - 绿色系 */
--success-color: #52c41a;        /* 成功状态 */
--success-bg: #f6ffed;           /* 成功背景 */

/* 警告色 - 橙色系 */
--warning-color: #faad14;        /* 警告状态 */
--warning-bg: #fffbe6;           /* 警告背景 */

/* 错误色 - 红色系 */
--error-color: #ff4d4f;          /* 错误状态 */
--error-bg: #fff2f0;             /* 错误背景 */

/* 信息色 - 蓝色系 */
--info-color: #1890ff;           /* 信息状态 */
--info-bg: #e6f7ff;              /* 信息背景 */
```

#### 3.1.3 中性色彩 (Neutral Colors)
```css
/* 文字颜色 */
--text-primary: #262626;         /* 主要文字 */
--text-secondary: #595959;       /* 次要文字 */
--text-tertiary: #8c8c8c;        /* 辅助文字 */
--text-disabled: #bfbfbf;        /* 禁用文字 */

/* 边框颜色 */
--border-color: #d9d9d9;         /* 默认边框 */
--border-light: #f0f0f0;         /* 浅色边框 */
--border-dark: #bfbfbf;          /* 深色边框 */

/* 背景颜色 */
--bg-white: #ffffff;             /* 纯白背景 */
--bg-gray: #fafafa;              /* 灰色背景 */
--bg-light: #f5f5f5;             /* 浅灰背景 */
```

#### 3.1.4 数据可视化色彩
```css
/* 图表颜色序列 */
--chart-color-1: #1890ff;        /* 主色 */
--chart-color-2: #52c41a;        /* 绿色 */
--chart-color-3: #faad14;        /* 橙色 */
--chart-color-4: #f5222d;        /* 红色 */
--chart-color-5: #722ed1;        /* 紫色 */

/* 价格涨跌颜色 */
--price-up: #52c41a;             /* 价格上涨 */
--price-down: #f5222d;           /* 价格下跌 */
--price-flat: #8c8c8c;           /* 价格持平 */
```

### 3.2 字体规范

#### 3.2.1 字体家族
```css
/* 主字体 */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 
             'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', 
             Helvetica, Arial, sans-serif;

/* 数字字体 */
font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 
             'Source Code Pro', monospace;
```

#### 3.2.2 字体大小和行高
```css
/* 标题字体 */
--font-size-h1: 38px;    line-height: 46px    /* 页面主标题 */
--font-size-h2: 30px;    line-height: 38px    /* 区块标题 */
--font-size-h3: 24px;    line-height: 32px    /* 小节标题 */
--font-size-h4: 20px;    line-height: 28px    /* 组件标题 */

/* 正文字体 */
--font-size-lg: 16px;    line-height: 24px    /* 大号正文 */
--font-size-base: 14px;  line-height: 22px    /* 标准正文 */
--font-size-sm: 12px;    line-height: 20px    /* 小号正文 */
--font-size-xs: 10px;    line-height: 16px    /* 辅助文字 */

/* 数据展示字体 */
--font-size-data-lg: 28px;  line-height: 36px /* 大号数据 */
--font-size-data-md: 20px;  line-height: 28px /* 中号数据 */
--font-size-data-sm: 16px;  line-height: 24px /* 小号数据 */
```

#### 3.2.3 字重规范
```css
--font-weight-light: 300;    /* 细体 */
--font-weight-normal: 400;   /* 正常 */
--font-weight-medium: 500;   /* 中等 */
--font-weight-bold: 600;     /* 加粗 */
```

### 3.3 间距系统

#### 3.3.1 基础间距单位
```css
/* 8px基础栅格系统 */
--space-xs: 4px;     /* 最小间距 */
--space-sm: 8px;     /* 小间距 */
--space-md: 16px;    /* 中等间距 */
--space-lg: 24px;    /* 大间距 */
--space-xl: 32px;    /* 特大间距 */
--space-xxl: 48px;   /* 超大间距 */
```

#### 3.3.2 组件间距
```css
/* 组件内间距 */
--padding-xs: 4px 8px;       /* 小按钮内边距 */
--padding-sm: 8px 16px;      /* 标准按钮内边距 */
--padding-md: 12px 20px;     /* 大按钮内边距 */
--padding-lg: 16px 24px;     /* 卡片内边距 */

/* 组件外间距 */
--margin-component: 16px;    /* 组件间距 */
--margin-section: 32px;      /* 区块间距 */
--margin-page: 24px;         /* 页面边距 */
```

### 3.4 阴影和圆角

#### 3.4.1 阴影规范
```css
/* 阴影层级 */
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.12);           /* 轻微阴影 */
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.15);          /* 标准阴影 */
--shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.08);          /* 深度阴影 */
--shadow-focus: 0 0 0 2px rgba(24, 144, 255, 0.2);    /* 焦点阴影 */
```

#### 3.4.2 圆角规范
```css
--border-radius-sm: 2px;     /* 小圆角 */
--border-radius-md: 6px;     /* 标准圆角 */
--border-radius-lg: 8px;     /* 大圆角 */
--border-radius-round: 50%;  /* 圆形 */
```

## 4. 组件设计规范

### 4.1 基础组件

#### 4.1.1 按钮组件 (Button)
```css
/* 主要按钮 */
.btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: #ffffff;
  padding: var(--padding-sm);
  border-radius: var(--border-radius-md);
  font-weight: var(--font-weight-medium);
}

/* 次要按钮 */
.btn-secondary {
  background-color: transparent;
  border-color: var(--border-color);
  color: var(--text-primary);
  padding: var(--padding-sm);
  border-radius: var(--border-radius-md);
}

/* 文字按钮 */
.btn-text {
  background-color: transparent;
  border: none;
  color: var(--primary-color);
  padding: var(--padding-xs);
}
```

#### 4.1.2 输入框组件 (Input)
```css
.input-field {
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  padding: 8px 12px;
  font-size: var(--font-size-base);
  transition: border-color 0.3s, box-shadow 0.3s;
}

.input-field:focus {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-focus);
}

.input-field:disabled {
  background-color: var(--bg-light);
  color: var(--text-disabled);
}
```

#### 4.1.3 卡片组件 (Card)
```css
.card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--padding-lg);
  margin-bottom: var(--margin-component);
}

.card-header {
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--border-light);
  margin-bottom: var(--space-md);
}

.card-title {
  font-size: var(--font-size-h4);
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);
}
```

### 4.2 数据展示组件

#### 4.2.1 表格组件 (Table)
```css
.table {
  width: 100%;
  border-collapse: collapse;
  background-color: var(--bg-white);
}

.table-header {
  background-color: var(--bg-gray);
  font-weight: var(--font-weight-medium);
  color: var(--text-secondary);
}

.table-cell {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
  text-align: left;
}

.table-cell-number {
  text-align: right;
  font-family: 'SF Mono', monospace;
}
```

#### 4.2.2 数据卡片组件
```css
.data-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: var(--border-radius-lg);
  padding: var(--space-lg);
  text-align: center;
}

.data-value {
  font-size: var(--font-size-data-lg);
  font-weight: var(--font-weight-bold);
  color: var(--primary-color);
  font-family: 'SF Mono', monospace;
}

.data-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-top: var(--space-xs);
}
```

#### 4.2.3 价格标签组件
```css
.price-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
}

.price-up {
  background-color: rgba(82, 196, 26, 0.1);
  color: var(--price-up);
}

.price-down {
  background-color: rgba(245, 34, 45, 0.1);
  color: var(--price-down);
}

.price-flat {
  background-color: rgba(140, 140, 140, 0.1);
  color: var(--price-flat);
}
```

### 4.3 导航组件

#### 4.3.1 顶部导航栏
```css
.navbar {
  height: 64px;
  background-color: var(--bg-white);
  border-bottom: 1px solid var(--border-light);
  box-shadow: var(--shadow-sm);
  padding: 0 var(--space-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navbar-brand {
  font-size: var(--font-size-h4);
  font-weight: var(--font-weight-bold);
  color: var(--primary-color);
}

.navbar-menu {
  display: flex;
  gap: var(--space-lg);
}
```

#### 4.3.2 侧边导航栏
```css
.sidebar {
  width: 240px;
  background-color: var(--bg-white);
  border-right: 1px solid var(--border-light);
  height: 100vh;
  overflow-y: auto;
}

.sidebar-menu-item {
  padding: 12px 24px;
  color: var(--text-primary);
  transition: background-color 0.3s;
}

.sidebar-menu-item:hover {
  background-color: var(--primary-bg);
}

.sidebar-menu-item.active {
  background-color: var(--primary-bg);
  color: var(--primary-color);
  border-right: 3px solid var(--primary-color);
}
```

## 5. 页面布局设计

### 5.1 整体布局结构

#### 5.1.1 主布局框架
```
┌─────────────────────────────────────────┐
│                Header                   │ 64px
├─────────────────────────────────────────┤
│        │                               │
│ Sidebar│           Content             │
│ 240px  │                               │
│        │                               │
│        │                               │
└─────────────────────────────────────────┘
```

#### 5.1.2 响应式断点
```css
/* 响应式断点 */
--breakpoint-xs: 480px;      /* 超小屏 */
--breakpoint-sm: 768px;      /* 小屏 */
--breakpoint-md: 992px;      /* 中屏 */
--breakpoint-lg: 1200px;     /* 大屏 */
--breakpoint-xl: 1600px;     /* 超大屏 */
```

### 5.2 页面设计规范

#### 5.2.1 登录页面设计
**布局特点**：
- 居中卡片布局，背景使用品牌渐变色
- 表单宽度固定400px，适配移动端
- Logo和标题突出显示

**组件构成**：
```
┌─────────────────────────────────────────┐
│                                         │
│  ┌─────────────────────────────────┐    │
│  │           Logo & Title          │    │
│  │                                 │    │
│  │         Login Form              │    │
│  │      [Username/Email]           │    │
│  │      [Password]                 │    │
│  │      [Remember Me] [Login]      │    │
│  │                                 │    │
│  │    [Forgot Password?] [Sign Up] │    │
│  └─────────────────────────────────┘    │
│                                         │
└─────────────────────────────────────────┘
```

#### 5.2.2 产品列表页面设计
**布局特点**：
- 上方搜索和筛选栏，下方表格展示
- 支持排序、分页和批量操作
- 右侧快速筛选面板

**组件构成**：
```
┌─────────────────────────────────────────┐
│  Search Bar    [Filters]    [Actions]  │
├─────────────────────────────────────────┤
│                          │              │
│        Product Table     │   Quick      │
│                          │   Filters    │
│                          │              │
│                          │              │
├─────────────────────────────────────────┤
│            Pagination                   │
└─────────────────────────────────────────┘
```

#### 5.2.3 价格走势页面设计
**布局特点**：
- 顶部产品选择器和时间筛选器
- 主要区域显示图表
- 底部显示数据统计信息

**组件构成**：
```
┌─────────────────────────────────────────┐
│ [Product Selector] [Time Range] [Export]│
├─────────────────────────────────────────┤
│                                         │
│             Price Chart                 │
│                                         │
│                                         │
├─────────────────────────────────────────┤
│     Statistics Cards                    │
│ [Min Price][Max Price][Avg Price][Trend]│
└─────────────────────────────────────────┘
```

#### 5.2.4 管理后台页面设计
**布局特点**：
- 左侧固定导航菜单
- 顶部面包屑导航
- 主要内容区域采用卡片式布局

**组件构成**：
```
┌─────────────────────────────────────────┐
│        Breadcrumb Navigation            │
├─────────────────────────────────────────┤
│        │                               │
│  Menu  │    Management Content         │
│        │                               │
│        │  ┌─────┐ ┌─────┐ ┌─────┐      │
│        │  │Card1│ │Card2│ │Card3│      │
│        │  └─────┘ └─────┘ └─────┘      │
│        │                               │
└─────────────────────────────────────────┘
```

## 6. 交互设计规范

### 6.1 交互原则

#### 6.1.1 反馈原则
- 所有用户操作都应有即时反馈
- 加载状态使用骨架屏或进度条
- 操作结果通过Toast消息显示

#### 6.1.2 容错原则
- 重要操作需要确认对话框
- 表单验证提供清晰的错误提示
- 支持操作撤销功能

### 6.2 交互状态设计

#### 6.2.1 加载状态
```css
.loading-skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

#### 6.2.2 悬停状态
```css
.interactive-element:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
}
```

#### 6.2.3 激活状态
```css
.button:active {
  transform: translateY(1px);
  box-shadow: var(--shadow-sm);
}
```

### 6.3 动画效果

#### 6.3.1 页面过渡动画
```css
.page-transition {
  animation: fadeInUp 0.3s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

#### 6.3.2 元素出现动画
```css
.element-appear {
  animation: slideInRight 0.4s ease-out;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

## 7. 响应式设计规范

### 7.1 响应式布局策略

#### 7.1.1 移动端适配 (< 768px)
- 隐藏侧边栏，改为抽屉式导航
- 表格改为卡片式展示
- 减少页面边距，增加内容显示区域

#### 7.1.2 平板端适配 (768px - 992px)
- 缩小侧边栏宽度至200px
- 调整表格列宽，隐藏非关键列
- 图表高度适当减少

#### 7.1.3 桌面端适配 (> 992px)
- 使用完整布局结构
- 表格显示完整信息
- 图表使用最佳展示比例

### 7.2 响应式组件设计

#### 7.2.1 响应式表格
```css
@media (max-width: 768px) {
  .table-responsive {
    display: block;
    overflow-x: auto;
  }
  
  .table-card {
    display: block;
    border: 1px solid var(--border-light);
    border-radius: var(--border-radius-md);
    margin-bottom: var(--space-md);
    padding: var(--space-md);
  }
}
```

#### 7.2.2 响应式导航
```css
@media (max-width: 992px) {
  .sidebar {
    position: fixed;
    left: -240px;
    transition: left 0.3s ease;
    z-index: 1000;
  }
  
  .sidebar.open {
    left: 0;
  }
  
  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
  }
}
```

## 8. 图表设计规范

### 8.1 图表样式规范

#### 8.1.1 色彩运用
- 使用品牌色作为主色调
- 多系列数据使用对比色
- 价格涨跌使用红绿色标识

#### 8.1.2 字体规范
```css
.chart-text {
  font-family: var(--font-family-base);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.chart-title {
  font-size: var(--font-size-h4);
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);
}
```

### 8.2 图表类型设计

#### 8.2.1 折线图设计 (价格走势)
- 线条粗细: 2px
- 数据点大小: 4px
- 网格颜色: rgba(0, 0, 0, 0.1)
- 填充透明度: 0.1

#### 8.2.2 柱状图设计 (价格对比)
- 柱子圆角: 2px
- 柱子间距: 20%
- 悬停透明度: 0.8
- 标签显示: 顶部数值

#### 8.2.3 面积图设计 (价格区间)
- 渐变填充: 从主色到透明
- 边界线粗细: 1px
- 区域透明度: 0.3
- 交互高亮: 透明度增加至0.5

### 8.3 图表交互设计

#### 8.3.1 工具提示 (Tooltip)
```css
.chart-tooltip {
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 8px 12px;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-sm);
  box-shadow: var(--shadow-md);
}
```

#### 8.3.2 图例设计
```css
.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  margin-top: var(--space-md);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.legend-indicator {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}
```

## 9. 状态设计规范

### 9.1 数据状态

#### 9.1.1 空状态设计
```css
.empty-state {
  text-align: center;
  padding: var(--space-xxl) var(--space-lg);
  color: var(--text-tertiary);
}

.empty-icon {
  font-size: 64px;
  color: var(--border-color);
  margin-bottom: var(--space-md);
}

.empty-text {
  font-size: var(--font-size-base);
  margin-bottom: var(--space-md);
}
```

#### 9.1.2 错误状态设计
```css
.error-state {
  text-align: center;
  padding: var(--space-xxl) var(--space-lg);
  color: var(--error-color);
}

.error-message {
  background-color: var(--error-bg);
  border: 1px solid var(--error-color);
  border-radius: var(--border-radius-md);
  padding: var(--space-md);
  margin: var(--space-md) 0;
}
```

### 9.2 表单状态

#### 9.2.1 验证状态
```css
.form-item.error .input-field {
  border-color: var(--error-color);
}

.form-item.success .input-field {
  border-color: var(--success-color);
}

.form-error-message {
  color: var(--error-color);
  font-size: var(--font-size-sm);
  margin-top: var(--space-xs);
}
```

## 10. 无障碍设计规范

### 10.1 颜色对比度
- 正文文字对比度不低于4.5:1
- 大号文字对比度不低于3:1
- 交互元素对比度不低于3:1

### 10.2 键盘导航
- 所有交互元素支持Tab键导航
- 焦点状态有明显视觉反馈
- 支持键盘快捷键操作

### 10.3 屏幕阅读器
- 图片提供alt属性
- 表单元素关联label
- 语义化HTML结构

## 11. 设计交付规范

### 11.1 设计文件组织
```
design/
├── assets/              # 设计资源
│   ├── icons/          # 图标文件
│   ├── images/         # 图片文件
│   └── fonts/          # 字体文件
├── components/         # 组件设计
├── pages/             # 页面设计
└── styleguide/        # 样式指南
```

### 11.2 设计规范检查清单

#### 11.2.1 视觉设计检查
- [ ] 颜色使用符合品牌规范
- [ ] 字体大小和行高合理
- [ ] 间距使用8px栅格系统
- [ ] 阴影和圆角统一

#### 11.2.2 交互设计检查
- [ ] 所有操作有反馈
- [ ] 加载状态有提示
- [ ] 错误信息清晰
- [ ] 关键操作有确认

#### 11.2.3 响应式设计检查
- [ ] 移动端适配完整
- [ ] 平板端布局合理
- [ ] 桌面端体验优秀
- [ ] 触控操作友好

#### 11.2.4 无障碍设计检查
- [ ] 颜色对比度达标
- [ ] 键盘导航完整
- [ ] 屏幕阅读器友好
- [ ] 语义化结构正确

## 12. 开发实施指南

### 12.1 CSS变量实现
建议使用CSS自定义属性实现设计规范：

```css
:root {
  /* 在此定义所有设计变量 */
  /* 开发时直接引用，保证一致性 */
}
```

### 12.2 组件库使用
基于Ant Design进行定制：

```css
/* 覆盖Ant Design默认样式 */
.ant-btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}
```

### 12.3 响应式实现
使用CSS Grid和Flexbox：

```css
.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 64px 1fr;
}

@media (max-width: 992px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
```

---

**文档版本**: v1.0  
**创建日期**: 2025-09-01  
**负责人**: UI/UX设计师  
**审核状态**: 待开发确认