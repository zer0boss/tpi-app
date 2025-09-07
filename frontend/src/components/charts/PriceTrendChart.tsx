import React, { useEffect, useRef } from 'react';
import { Chart } from '@antv/g2';
import { Card, Spin, Statistic, Slider, Divider } from 'antd';
import { ExpandOutlined, CompressOutlined } from '@ant-design/icons';
import styled from 'styled-components';

interface PriceData {
  date: string;
  price: number;
  category: string;
}

interface PriceTrendChartProps {
  data: PriceData[];
  loading?: boolean;
  title?: string;
  height?: number;
  currentPrice?: number;
  wholesalePrice?: number;
  onHeightChange?: (height: number) => void;
}

const ChartContainer = styled.div<{ height: number }>`
  width: 100%;
  height: ${props => props.height}px;
  position: relative;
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

const SizeControl = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
`;

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({
  data,
  loading = false,
  title = '价格走势图',
  height = 400,
  currentPrice,
  wholesalePrice,
  onHeightChange
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current || loading || !data.length) return;

    // 销毁之前的图表实例
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // 创建新的图表实例
    const chart = new Chart({
      container: chartRef.current,
      autoFit: true,
      height: height - 120, // 减去header高度
    });

    // 为单个产品数据，只显示价格线
    chart
      .data(data)
      .mark('line')
      .encode('x', 'date')
      .encode('y', 'price')
      .encode('color', () => '#1890ff')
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
      .style('lineWidth', 3)
      .style('lineCap', 'round')
      .style('lineJoin', 'round');
      
    // 添加批发价格参考线
    if (wholesalePrice !== undefined) {
      chart
        .mark('line')
        .encode('x', 'date')
        .encode('y', () => wholesalePrice)
        .encode('color', () => '#52c41a')
        .style('lineWidth', 2)
        .style('lineDash', [5, 5])
        .style('lineCap', 'round');
      
      // 添加批发价文本标注
      chart
        .mark('text')
        .data([{ value: wholesalePrice, label: '批发价' }])
        .encode('x', () => data[data.length - 1]?.date || '')
        .encode('y', 'value')
        .encode('text', 'label')
        .encode('color', () => '#52c41a')
        .style('textAlign', 'left')
        .style('fontSize', 12)
        .style('fontWeight', 'bold');
    }
    
    // 添加市场价文本标注
    if (currentPrice !== undefined) {
      chart
        .mark('text')
        .data([{ value: currentPrice, label: '市场价' }])
        .encode('x', () => data[data.length - 1]?.date || '')
        .encode('y', 'value')
        .encode('text', 'label')
        .encode('color', () => '#1890ff')
        .style('textAlign', 'left')
        .style('fontSize', 12)
        .style('fontWeight', 'bold');
    }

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
  }, [data, loading, height]);

  const handleHeightChange = (newHeight: number) => {
    onHeightChange?.(newHeight);
  };

  if (loading) {
    return (
      <Card title={title}>
        <LoadingWrapper>
          <Spin size="large" />
        </LoadingWrapper>
      </Card>
    );
  }

  if (!data.length) {
    return (
      <Card title={title}>
        <LoadingWrapper>
          <div style={{ textAlign: 'center', color: '#999', fontSize: '14px' }}>
            暂无数据
          </div>
        </LoadingWrapper>
      </Card>
    );
  }

  return (
    <Card title={title} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <ChartHeader>
        <PriceInfo>
          {currentPrice !== undefined && (
            <Statistic
              title="市场价"
              value={currentPrice}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff', fontSize: '20px' }}
            />
          )}
          {wholesalePrice !== undefined && (
            <Statistic
              title="批发价"
              value={wholesalePrice}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a', fontSize: '20px' }}
            />
          )}
          {currentPrice !== undefined && wholesalePrice !== undefined && (
            <Statistic
              title="价差"
              value={currentPrice - wholesalePrice}
              precision={2}
              prefix="¥"
              valueStyle={{ 
                color: currentPrice > wholesalePrice ? '#ff4d4f' : '#52c41a',
                fontSize: '20px'
              }}
            />
          )}
        </PriceInfo>
        
        <ChartControls>
          <SizeControl>
            <CompressOutlined />
            <Slider
              min={300}
              max={800}
              value={height}
              onChange={handleHeightChange}
              style={{ width: 100 }}
              tooltip={{ formatter: (value) => `${value}px` }}
            />
            <ExpandOutlined />
          </SizeControl>
          <span style={{ fontSize: '12px', color: '#999' }}>图表高度: {height}px</span>
        </ChartControls>
      </ChartHeader>
      
      <Divider style={{ margin: '0 0 16px 0' }} />
      
      <div style={{ flex: 1 }}>
        <ChartContainer height={height} ref={chartRef} />
      </div>
    </Card>
  );
};