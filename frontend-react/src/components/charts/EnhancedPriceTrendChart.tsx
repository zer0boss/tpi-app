import React, { useEffect, useRef, useState } from 'react';
import { Chart } from '@antv/g2';
import { Card, Spin, Statistic, Divider, Button } from 'antd';
import { 
  LeftOutlined, 
  RightOutlined,
  ZoomInOutlined,
  ZoomOutOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import Hammer from 'hammerjs';
import { apiService } from '../../services/api';

interface PriceData {
  date: string;
  price: number;
  category: string;
}

interface Product {
  id: string;
  name: string;
  currentPrice: number;
  wholesalePrice: number;
}

// 移除自定义的Hammer.js类型定义，因为我们已经安装了@types/hammerjs

interface EnhancedPriceTrendChartProps {
  product: Product;
  initialData?: PriceData[];
  loading?: boolean;
  title?: string;
  height?: number;
  onHeightChange?: (height: number) => void;
}

const ChartContainer = styled.div`
  width: 100%;
  height: 800px;
  position: relative;
  outline: none;
  cursor: default;
  padding: 10px;
  
  &.dragging {
    cursor: grabbing;
  }
  
  &:focus {
    outline: 2px solid #1890ff;
    outline-offset: 2px;
  }
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  min-height: 200px;
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  padding: 16px 24px 0;
`;

const PriceInfo = styled.div`
  display: flex;
  gap: 32px;
`;

const ChartControls = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 200px;
`;

const DataControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  
  .control-btn {
    padding: 4px 8px;
    font-size: 12px;
  }
  
  .data-range {
    font-size: 12px;
    color: #666;
    min-width: 120px;
    text-align: center;
  }
`;


export const EnhancedPriceTrendChart: React.FC<EnhancedPriceTrendChartProps> = ({
  product,
  initialData = [],
  loading: externalLoading = false,
  title
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const [data, setData] = useState<PriceData[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [displayData, setDisplayData] = useState<PriceData[]>([]);
  const [dataRange, setDataRange] = useState({ start: 0, end: 0, total: 0 });

  // 自动加载历史数据 - 产品切换时触发
  useEffect(() => {
    if (product?.id) {
      loadHistoryData();
    }
  }, [product.id]);

  // 数据范围变化时更新显示数据
  useEffect(() => {
    if (data.length > 0 && dataRange.total > 0) {
      setDisplayData(data.slice(dataRange.start, dataRange.end));
    }
  }, [data, dataRange]);

  // 加载详细历史数据 - 参考传统版本完整实现
  const loadHistoryData = async () => {
    try {
      setLoading(true);
      console.log(`📈 自动加载产品 ${product.name} 的完整历史数据...`);
      
      // 直接调用历史数据API，不依赖产品详情API
      const response = await apiService.get<any>(`/products/${product.id}/price-history`);
      
      if (response.history && response.history.length > 0) {
        // 按照传统版本的数据处理方式
        const historyWithChange = response.history.map((item: any, index: number) => {
          if (index === 0) {
            return { 
              date: item.money_day,
              price: parseFloat(item.money),
              category: product.name,
              priceChange: 0
            };
          }
          const change = (parseFloat(item.money) - parseFloat(response.history[index - 1].money));
          return {
            date: item.money_day,
            price: parseFloat(item.money),
            category: product.name,
            priceChange: change
          };
        });

        setData(historyWithChange);
        // 初始化显示数据范围 - 默认显示所有数据
        const total = historyWithChange.length;
        setDisplayData(historyWithChange);
        setDataRange({ start: 0, end: total, total });
        console.log(`✅ 自动加载完成：${historyWithChange.length} 条完整历史数据`);
      } else {
        console.warn('⚠️ 历史数据为空，使用基础数据');
        setData([{
          date: new Date().toISOString().split('T')[0],
          price: product.currentPrice,
          category: product.name
        }]);
      }
    } catch (error) {
      console.error('💥 自动加载历史数据失败:', error);
      // 失败时使用基础数据，不显示错误消息干扰用户
      const basicData = [{
        date: new Date().toISOString().split('T')[0],
        price: product.currentPrice,
        category: product.name
      }];
      setData(basicData);
      setDisplayData(basicData);
      setDataRange({ start: 0, end: 1, total: 1 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!chartRef.current || loading || externalLoading || !displayData.length) return;

    // 销毁之前的图表实例
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // 创建新的图表实例
    const chart = new Chart({
      container: chartRef.current,
      autoFit: true,
      height: 780, // 固定高度为800px减去padding 20px
    });

    // 准备所有数据
    const allData = [
      ...displayData.map(item => ({
        ...item,
        series: '价格走势'
      }))
    ];
    
    // 添加批发价格参考线数据（颜色改为橙色）
    if (product.wholesalePrice) {
      allData.push(...displayData.map(item => ({
        date: item.date,
        price: product.wholesalePrice,
        category: item.category,
        series: '批发价'
      })));
    }
    
    // 为所有数据绘制线
    chart
      .data(allData)
      .mark('line')
      .encode('x', 'date')
      .encode('y', 'price')
      .encode('color', 'series')
      .encode('shape', 'smooth')
      .axis('x', { 
        tickCount: 50, // 最多显示5个刻度
        tickMethod: (start: number, end: number, count: number) => {
          // 自定义刻度生成方法，确保不超过5个刻度且至少显示2个
          const maxCount = Math.min(Math.max(count, 2), 50);
          if (maxCount <= 1) return [start, end];
          const step = (end - start) / (maxCount - 1);
          return Array.from({ length: maxCount }, (_, i) => start + i * step);
        },
        label: {
          formatter: (text: string) => {
            // 只显示年月格式
            const date = new Date(text);
            return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
          },
          align: 'horizontal' // 严格保持水平显示
        },
        title: false, // 隐藏坐标轴标题
        line: true,
        tickLine: true
      })
      .style('lineWidth', (item: any) => {
        if (item.series === '价格走势') {
          return 3;
        } else {
          return 2;
        }
      })
      .style('lineDash', (item: any) => {
        if (item.series === '批发价') {
          return [5, 5];
        } else {
          return [];
        }
      })
      .style('lineCap', 'round')
      .style('lineJoin', 'round');
      
    // 定义颜色映射
    chart.scale('color', {
      domain: ['价格走势', '批发价'],
      range: ['#1890ff', '#fa8c16']
    });
    
    // 添加图例配置
    chart.legend({
      color: {
        itemMarker: 'circle',
        layout: { justifyContent: 'flex-end' },
      },
    });

    // 渲染图表
    chart.render();

    // 保存图表实例
    chartInstance.current = chart;

    // 清理函数
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [displayData, loading, externalLoading, product.currentPrice, product.wholesalePrice]);

  
  // 数据控制函数
  const showMoreData = (count: number = 50) => {
    if (dataRange.start > 0) {
      const newStart = Math.max(0, dataRange.start - count);
      const newEnd = dataRange.end - (dataRange.start - newStart);
      setDataRange(prev => ({ ...prev, start: newStart, end: newEnd }));
    }
  };

  const showLessData = (count: number = 50) => {
    if (dataRange.end < dataRange.total) {
      const newEnd = Math.min(dataRange.total, dataRange.end + count);
      const newStart = dataRange.start + (newEnd - dataRange.end);
      setDataRange(prev => ({ ...prev, start: newStart, end: newEnd }));
    }
  };

  const zoomIn = () => {
    const currentCount = dataRange.end - dataRange.start;
    if (currentCount > 10) { // 最少显示10个数据点
      const reduceCount = Math.floor(currentCount * 0.2);
      const newStart = dataRange.start + reduceCount;
      const newEnd = dataRange.end - reduceCount;
      setDataRange(prev => ({ ...prev, start: newStart, end: newEnd }));
    }
  };

  const zoomOut = () => {
    const currentCount = dataRange.end - dataRange.start;
    if (dataRange.start > 0 || dataRange.end < dataRange.total) {
      const expandCount = Math.floor(currentCount * 0.2);
      const newStart = Math.max(0, dataRange.start - expandCount);
      const newEnd = Math.min(dataRange.total, dataRange.end + expandCount);
      setDataRange(prev => ({ ...prev, start: newStart, end: newEnd }));
    }
  };

  const resetView = () => {
    const total = dataRange.total;
    const displayCount = Math.min(50, total);
    const start = total - displayCount;
    setDataRange({ start, end: total, total });
  };

  // 以鼠标位置为中心的放大功能
  const zoomInCenter = (e: WheelEvent) => {
    const currentCount = dataRange.end - dataRange.start;
    if (currentCount > 10) { // 最少显示10个数据点
      const reduceCount = Math.floor(currentCount * 0.1); // 减少10%的数据点
      const chartRect = chartRef.current?.getBoundingClientRect();
      
      if (chartRect) {
        // 计算鼠标在图表中的相对位置
        const mouseX = e.clientX - chartRect.left;
        const chartWidth = chartRect.width;
        const mouseRatio = mouseX / chartWidth;
        
        // 根据鼠标位置调整放大中心
        const newStart = Math.max(0, Math.floor(dataRange.start + reduceCount * mouseRatio));
        const newEnd = Math.min(dataRange.total, Math.floor(dataRange.end - reduceCount * (1 - mouseRatio)));
        
        // 确保至少显示10个数据点
        if (newEnd - newStart >= 10) {
          setDataRange({ start: newStart, end: newEnd, total: dataRange.total });
        }
      }
    }
  };

  // 以鼠标位置为中心的缩小功能
  const zoomOutCenter = (e: WheelEvent) => {
    const currentCount = dataRange.end - dataRange.start;
    if (dataRange.start > 0 || dataRange.end < dataRange.total) {
      const expandCount = Math.floor(currentCount * 0.1); // 增加10%的数据点
      const chartRect = chartRef.current?.getBoundingClientRect();
      
      if (chartRect) {
        // 计算鼠标在图表中的相对位置
        const mouseX = e.clientX - chartRect.left;
        const chartWidth = chartRect.width;
        const mouseRatio = mouseX / chartWidth;
        
        // 根据鼠标位置调整缩小中心
        const newStart = Math.max(0, Math.floor(dataRange.start - expandCount * mouseRatio));
        const newEnd = Math.min(dataRange.total, Math.floor(dataRange.end + expandCount * (1 - mouseRatio)));
        
        setDataRange({ start: newStart, end: newEnd, total: dataRange.total });
      }
    }
  };

  // 添加键盘事件监听和手势控制
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 只有当图表容器获得焦点时才响应键盘事件
      if (document.activeElement === chartRef.current) {
        e.preventDefault(); // 防止页面滚动
        switch (e.key) {
          case 'ArrowLeft':
            showMoreData(10);
            break;
          case 'ArrowRight':
            showLessData(10);
            break;
          case '+':
          case 'ArrowUp':
            zoomIn();
            break;
          case '-':
          case 'ArrowDown':
            zoomOut();
            break;
          case '0':
            resetView();
            break;
          default:
            break;
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // 只有当鼠标在图表容器上时才响应滚轮事件
      if (e.target instanceof Element && chartRef.current?.contains(e.target)) {
        e.preventDefault(); // 防止页面滚动
        if (e.deltaY < 0) {
          // 向上滚动，缩小图表
          zoomOutCenter(e);
        } else {
          // 向下滚动，放大图表
          zoomInCenter(e);
        }
      }
    };

    // 添加鼠标拖动功能
    let isDragging = false;
    let dragStartX = 0;
    let dragStartTimeRange = { start: 0, end: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && e.target instanceof Element && chartRef.current?.contains(e.target)) { // 只处理左键
        isDragging = true;
        dragStartX = e.clientX;
        dragStartTimeRange = { ...dataRange };
        
        // 添加拖动样式
        if (chartRef.current) {
          chartRef.current.classList.add('dragging');
          chartRef.current.style.cursor = 'grabbing';
          chartRef.current.style.userSelect = 'none'; // 防止文本选择
        }
        
        e.preventDefault();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && chartRef.current) {
        const deltaX = e.clientX - dragStartX;
        const chartRect = chartRef.current.getBoundingClientRect();
        const chartWidth = chartRect.width;
        
        // 根据鼠标移动距离计算数据点的移动数量
        const totalDataPoints = dataRange.total;
        const visibleDataPoints = dataRange.end - dataRange.start;
        const dataPointsPerPixel = visibleDataPoints / chartWidth;
        const dataPointsToMove = Math.round(deltaX * dataPointsPerPixel);
        
        // 计算新的数据范围（基于初始状态，而不是上一次的状态）
        let newStart = dragStartTimeRange.start - dataPointsToMove;
        let newEnd = dragStartTimeRange.end - dataPointsToMove;
        
        // 边界检查
        if (newStart < 0) {
          newStart = 0;
          newEnd = visibleDataPoints;
        } else if (newEnd > totalDataPoints) {
          newEnd = totalDataPoints;
          newStart = totalDataPoints - visibleDataPoints;
        }
        
        setDataRange({ start: newStart, end: newEnd, total: dataRange.total });
      } else if (chartRef.current && !isDragging) {
        // 鼠标移动时显示十字星光标
        chartRef.current.style.cursor = 'crosshair';
      }
    };

    const handleMouseUp = () => {
      if (isDragging && chartRef.current) {
        // 移除拖动样式
        chartRef.current.classList.remove('dragging');
        chartRef.current.style.cursor = 'crosshair';
        chartRef.current.style.userSelect = 'auto';
      }
      isDragging = false;
    };

    // 鼠标离开图表区域
    const handleMouseLeave = () => {
      if (chartRef.current) {
        chartRef.current.style.cursor = 'default';
      }
    };

    const chartContainer = chartRef.current;
    let hammer: HammerManager | null = null;
    
    // 鼠标进入图表区域
    const handleMouseEnter = () => {
      if (chartRef.current && !isDragging) {
        chartRef.current.style.cursor = 'crosshair';
      }
    };
    
    if (chartContainer) {
      chartContainer.addEventListener('keydown', handleKeyDown as EventListener);
      chartContainer.addEventListener('wheel', handleWheel as EventListener, { passive: false });
      chartContainer.addEventListener('mousedown', handleMouseDown as EventListener);
      chartContainer.addEventListener('mouseenter', handleMouseEnter as EventListener);
      chartContainer.addEventListener('mouseleave', handleMouseLeave as EventListener);
      document.addEventListener('mousemove', handleMouseMove as EventListener);
      document.addEventListener('mouseup', handleMouseUp as EventListener);
      
      // 添加手势控制
      hammer = new (Hammer as any)(chartContainer);
      if (hammer) {
        hammer.get('swipe').set({ direction: Hammer.DIRECTION_HORIZONTAL });
        hammer.get('pinch').set({ enable: true });
        
        hammer.on('swipeleft', () => {
          showLessData(10);
        });
        
        hammer.on('swiperight', () => {
          showMoreData(10);
        });
        
        hammer.on('pinchin', () => {
          zoomIn();
        });
        
        hammer.on('pinchout', () => {
          zoomOut();
        });
      }
    }

    return () => {
      if (chartContainer) {
        chartContainer.removeEventListener('keydown', handleKeyDown as EventListener);
        chartContainer.removeEventListener('wheel', handleWheel as EventListener);
        chartContainer.removeEventListener('mousedown', handleMouseDown as EventListener);
        chartContainer.removeEventListener('mouseenter', handleMouseEnter as EventListener);
        chartContainer.removeEventListener('mouseleave', handleMouseLeave as EventListener);
      }
      document.removeEventListener('mousemove', handleMouseMove as EventListener);
      document.removeEventListener('mouseup', handleMouseUp as EventListener);
      if (hammer) {
        hammer.destroy();
      }
    };
  }, [dataRange, chartRef]);

  const isLoading = loading || externalLoading;
  const chartTitle = title || `${product.name} - 价格走势`;

  if (isLoading) {
    return (
      <Card title={chartTitle}>
        <LoadingWrapper>
          <Spin size="large" />
          <div style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
            正在加载 {product.name} 的历史数据...
          </div>
        </LoadingWrapper>
      </Card>
    );
  }

  return (
    <Card 
      title={chartTitle}
      style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#e6f7ff', border: '2px solid #1890ff' }}
    >
      <ChartHeader>
        <PriceInfo>
          <Statistic
            title="市场价"
            value={product.currentPrice}
            precision={2}
            prefix="¥"
            valueStyle={{ color: '#1890ff' }}
          />
          <Statistic
            title="批发价"
            value={product.wholesalePrice}
            precision={2}
            prefix="¥"
            valueStyle={{ color: '#52c41a' }}
          />
          <Statistic
            title="数据点数"
            value={data.length}
            suffix="个"
            valueStyle={{ color: '#722ed1' }}
          />
        </PriceInfo>
        
        <ChartControls>
          <DataControls>
            <Button 
              type="primary" 
              size="small" 
              icon={<LeftOutlined />} 
              onClick={() => showMoreData(50)}
              disabled={dataRange.start === 0}
              className="control-btn"
            />
            <Button 
              type="primary" 
              size="small" 
              icon={<RightOutlined />} 
              onClick={() => showLessData(50)}
              disabled={dataRange.end === dataRange.total}
              className="control-btn"
            />
            <Button 
              size="small" 
              icon={<ZoomInOutlined />} 
              onClick={zoomIn}
              disabled={dataRange.end - dataRange.start <= 10}
              className="control-btn"
            />
            <Button 
              size="small" 
              icon={<ZoomOutOutlined />} 
              onClick={zoomOut}
              disabled={dataRange.start === 0 && dataRange.end === dataRange.total}
              className="control-btn"
            />
            <div className="data-range">
              {dataRange.start + 1}-{dataRange.end} / {dataRange.total}
            </div>
          </DataControls>
        </ChartControls>
      </ChartHeader>
      
      <Divider style={{ margin: '0 0 16px 0' }} />
      
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChartContainer 
          ref={chartRef} 
          tabIndex={0}
          style={{ height: '100%' }}
        />
      </div>
    </Card>
  );
};