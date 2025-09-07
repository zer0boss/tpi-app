import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../services/productService';

// 本地类型定义
interface Product {
  id: string;
  name: string;
  currentPrice: number;
  wholesalePrice: number;
  type: '1' | '2';
  manufacturer: string;
  companyCode: string;
  priceSegment?: string;
  isActive: boolean;
  isDistributor: boolean;
  createdAt?: string;
  updatedAt?: string;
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

// 产品列表查询
export const useProducts = (filters?: Partial<ProductFilters>) => {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
    staleTime: 5 * 60 * 1000, // 5分钟
    retry: 2,
  });
};

// 单个产品查询
export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProduct(id),
    enabled: !!id,
  });
};

// 产品价格历史查询
export const useProductPriceHistory = (id: string) => {
  return useQuery({
    queryKey: ['productPriceHistory', id],
    queryFn: () => productService.getProductPriceHistory(id),
    enabled: !!id,
  });
};

// 生产企业列表查询
export const useManufacturers = () => {
  return useQuery({
    queryKey: ['manufacturers'],
    queryFn: () => productService.getManufacturers(),
    staleTime: 10 * 60 * 1000, // 10分钟
  });
};

// 产品更新变更
export const useProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, product }: { id: string; product: Partial<Product> }) =>
      productService.updateProduct(id, product),
    onSuccess: () => {
      // 更新成功后重新获取产品列表
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      console.error('产品更新失败:', error);
    },
  });
};

// 产品创建变更
export const useCreateProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (product: Omit<Product, 'id'>) => 
      productService.createProduct(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

// 产品删除变更
export const useDeleteProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};