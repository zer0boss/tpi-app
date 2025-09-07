import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/productService';

// 仪表盘数据查询
export const useDashboardData = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getDashboardData(),
    refetchInterval: 30 * 1000, // 30秒自动刷新
    staleTime: 1 * 60 * 1000, // 1分钟
  });
};

// 价格指数数据查询
export const usePriceIndexData = () => {
  return useQuery({
    queryKey: ['priceIndex'],
    queryFn: () => dashboardService.getPriceIndexData(),
    refetchInterval: 5 * 60 * 1000, // 5分钟自动刷新
    staleTime: 2 * 60 * 1000, // 2分钟
  });
};