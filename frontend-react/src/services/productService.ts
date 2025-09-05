import { apiService } from './api';

// 扩展Product接口以支持新的仪表盘需求
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  currentPrice: number;
  wholesalePrice: number;
  change: number;
  changePercent: number;
  isInverted: boolean;
  premium: number; // 溢价 = 市场价 - 批发价
  lastUpdate: string;
  // 原有字段保持兼容
  type?: '1' | '2';
  manufacturer?: string;
  companyCode?: string;
  priceSegment?: string;
  isActive?: boolean;
  isDistributor?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPriceHistory {
  productId: string;
  productName: string;
  data: Array<{
    date: string;
    price: number;
    category: string;
  }>;
}

export interface DashboardSummary {
  totalProducts: number;
  invertedProducts: number;
  priceIndex: number;
  lastUpdate: string;
}

interface ProductFilters {
  type: string;
  manufacturer: string[];
  isDistributor: string;
  priceSegment: string[];
  comprehensivePriceSegment: string;
  minPrice: string;
  maxPrice: string;
  search: string;
}

interface PriceHistoryItem {
  id: string;
  productId: string;
  price: number;
  date: string;
  priceChange?: number;
}

interface DashboardData {
  totalProducts: number;
  invertedProducts: number;
  lastUpdate: string;
  priceIndex: number;
}

// API响应格式转换器 - 参考传统版本完整映射
const transformProduct = (apiProduct: any): Product => {
  const currentPrice = parseFloat(apiProduct.current_price) || 0;
  const wholesalePrice = parseFloat(apiProduct.guide_price) || 0;
  const change = parseFloat(apiProduct.bili) || 0;
  const premium = currentPrice - wholesalePrice; // 计算溢价
  
  return {
    id: apiProduct.product_id.toString(),
    name: apiProduct.product_name,
    brand: apiProduct.manufacturer || '未知品牌',
    category: getCategoryByType(apiProduct.type),
    currentPrice: currentPrice,
    wholesalePrice: wholesalePrice,
    change: change,
    changePercent: wholesalePrice > 0 ? (change / wholesalePrice) * 100 : 0,
    isInverted: currentPrice < wholesalePrice, // 倒挂判断：市价 < 批发价
    premium: premium, // 溢价 = 市场价 - 批发价
    lastUpdate: apiProduct.updated_at || new Date().toISOString(),
    // 保留原有字段以兼容现有代码
    type: apiProduct.type?.toString() as '1' | '2',
    manufacturer: apiProduct.manufacturer || '',
    companyCode: apiProduct.company_code || '',
    priceSegment: apiProduct.price_segment?.toString(),
    isActive: apiProduct.is_active === 1,
    isDistributor: apiProduct.is_distributor === 1,
    createdAt: apiProduct.created_at,
    updatedAt: apiProduct.updated_at,
  };
};

// 辅助函数：根据type获取分类
function getCategoryByType(type?: string): string {
  switch (type) {
    case '1': return '高端卷烟';
    case '2': return '中端卷烟';
    default: return '低端卷烟';
  }
}

const transformPriceHistory = (apiHistory: any): PriceHistoryItem => ({
  id: apiHistory.id?.toString() || '',
  productId: apiHistory.product_id?.toString() || '',
  price: apiHistory.money,
  date: apiHistory.money_day,
  priceChange: apiHistory.price_change,
});

export class ProductService {
  // 获取产品列表 - 参考传统版本，完整加载所有数据
  async getProducts(filters?: Partial<ProductFilters>): Promise<{ products: Product[]; total: number }> {
    const params = {
      limit: 10000, // 像传统版本一样加载所有产品
      sort_by: 'product_name',
      sort_order: 'ASC',
      search: '',
      ...filters,
      // 处理数组类型的参数
      manufacturer: filters?.manufacturer?.join(',') || '',
      price_segment: filters?.priceSegment?.join(',') || '',
      is_distributor: filters?.isDistributor,
    };

    const response = await apiService.get<any>('/products', params);
    
    return {
      products: response.products.map(transformProduct),
      total: response.total || response.products.length,
    };
  }

  // 获取单个产品
  async getProduct(id: string): Promise<Product> {
    const response = await apiService.get<any>(`/products/${id}`);
    return transformProduct(response);
  }

  // 更新产品
  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const apiData = {
      product_name: product.name,
      guide_price: product.wholesalePrice,
      type: product.type ? parseInt(product.type) : undefined,
      manufacturer: product.manufacturer,
      company_code: product.companyCode,
      price_segment: product.priceSegment ? parseInt(product.priceSegment) : undefined,
      is_active: product.isActive ? 1 : 0,
      is_distributor: product.isDistributor ? 1 : 0,
    };

    const response = await apiService.put<any>(`/products/${id}`, apiData);
    return transformProduct(response);
  }

  // 创建产品
  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const apiData = {
      product_name: product.name,
      guide_price: product.wholesalePrice,
      current_price: product.currentPrice,
      type: parseInt(product.type),
      manufacturer: product.manufacturer,
      company_code: product.companyCode,
      price_segment: product.priceSegment ? parseInt(product.priceSegment) : null,
      is_active: product.isActive ? 1 : 0,
      is_distributor: product.isDistributor ? 1 : 0,
    };

    const response = await apiService.post<any>('/products', apiData);
    return transformProduct(response);
  }

  // 删除产品
  async deleteProduct(id: string): Promise<void> {
    await apiService.delete(`/products/${id}`);
  }

  // 获取产品价格历史 - 扩展版本支持图表数据格式 (优化版本)
  async getProductChartHistory(id: string, days: number = 30): Promise<ProductPriceHistory> {
    try {
      const response = await apiService.get<any>(`/products/${id}/price-history`);
      
      // 从产品列表中找到对应的产品信息，避免单独的API调用
      const { products } = await this.getProducts();
      const product = products.find(p => p.id === id);
      const productName = product?.name || '未知产品';
      
      const chartData = response.history.map((item: any) => ({
        date: item.money_day,
        price: item.money,
        category: productName
      }));

      return {
        productId: id,
        productName: productName,
        data: chartData
      };
    } catch (error) {
      console.error(`获取产品${id}历史数据失败:`, error);
      // 如果获取失败，返回空数据而不是抛出错误
      return {
        productId: id,
        productName: '未知产品',
        data: []
      };
    }
  }

  // 获取产品价格历史 - 基础版本
  async getProductPriceHistory(id: string): Promise<PriceHistoryItem[]> {
    const response = await apiService.get<any>(`/products/${id}/price-history`);
    return response.history.map(transformPriceHistory);
  }

  // 获取增强的产品列表 - 简化版本，参考传统版本
  async getProductsForDashboard(): Promise<Product[]> {
    // 直接使用基础产品数据，不需要额外的历史数据调用
    const { products } = await this.getProducts();
    
    // 返回已经通过transformProduct处理过的完整产品数据
    // transformProduct已经包含了倒挂计算等所有必要逻辑
    return products;
  }

  private getCategoryByType(type?: string): string {
    return getCategoryByType(type);
  }


  // 获取生产企业列表
  async getManufacturers(): Promise<string[]> {
    const response = await apiService.get<string[]>('/manufacturers');
    return response;
  }
}

export class DashboardService {
  // 获取仪表盘数据
  async getDashboardData(): Promise<DashboardData> {
    const response = await apiService.get<any>('/dashboard');
    
    return {
      totalProducts: response.total_products,
      invertedProducts: response.inverted_products,
      lastUpdate: response.recent_changes?.[0]?.updated_at || '',
      priceIndex: 0, // 需要从价格指数API获取
    };
  }

  // 获取价格指数数据
  async getPriceIndexData(): Promise<{ latest: number; history: Array<{ date: string; index: number }> }> {
    const response = await apiService.get<any>('/price-index');
    
    return {
      latest: response.latest_index?.index || 0,
      history: response.history || [],
    };
  }
}

// 导出服务实例
export const productService = new ProductService();
export const dashboardService = new DashboardService();