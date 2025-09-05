// 产品相关类型定义
export interface Product {
  id: string;
  name: string;
  currentPrice: number;
  wholesalePrice: number;
  type: '1' | '2'; // 一类、二类
  manufacturer: string;
  companyCode: string;
  priceSegment?: string;
  isActive: boolean;
  isDistributor: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// 价格历史记录
export interface PriceHistoryItem {
  id: string;
  productId: string;
  price: number;
  date: string;
  priceChange?: number;
}

// 产品筛选器
export interface ProductFilters {
  type: string;
  manufacturer: string[];
  isDistributor: string;
  priceSegment: string[];
  comprehensivePriceSegment: string;
  minPrice: string;
  maxPrice: string;
  search: string;
}

// 排序配置
export interface SortConfig {
  field: string;
  order: 'ASC' | 'DESC';
}

// 仪表盘数据
export interface DashboardData {
  totalProducts: number;
  invertedProducts: number;
  lastUpdate: string;
  priceIndex: number;
}

// 价格指数数据
export interface PriceIndexData {
  date: string;
  index: number;
}

// 时间范围类型
export type TimeRangeType = '7d' | '30d' | '90d' | '180d' | '365d' | '730d' | '1095d' | 'all';

// API响应通用格式
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

// 分页参数
export interface PaginationParams {
  page: number;
  limit: number;
}

// 用户信息
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
}

// 主题类型
export type ThemeType = 'light' | 'dark';