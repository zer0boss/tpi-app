import React, { useEffect, useRef } from 'react';
import { Chart } from '@antv/g2';
import { Card, Spin, Statistic } from 'antd';
import { RiseOutlined, FallOutlined } from '@ant-design/icons';
import styled from 'styled-components';

interface PriceIndexData {
  date: string;
  index: number;
}

interface PriceIndexChartProps {
  data: PriceIndexData[];
  loading?: boolean;
  title?: string;
  height?: number;
}

const ChartContainer = styled.div<{ height: number }>`
  width: 100%;
  height: ${props => props.height}px;
  position: relative;
`;

const IndexHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  min-height: 200px;
`;

export const PriceIndexChart: React.FC<PriceIndexChartProps> = ({
  data,
  loading = false,
  title = '价格指数',
  height = 200
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current || loading || !data.length) return;

    // 销毁之前的图表实例
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // 判断趋势颜色
    const isUpward = data[data.length - 1].index > data[0].index;
    const trendColor = isUpward ? '#52c41a' : '#ff4d4f';

    // 创建新的图表实例
    const chart = new Chart({
      container: chartRef.current,
      autoFit: true,
      height: height,
    });

    // 使用正确的G2 API绘制面积图
    chart
      .data(data)
      .mark('area')
      .encode('x', 'date')
      .encode('y', 'index')
      .encode('color', () => trendColor)
      .style('fillOpacity', 0.3);

    // 添加线图
    chart
      .mark('line')
      .encode('x', 'date')
      .encode('y', 'index')
      .encode('color', () => trendColor)
      .encode('shape', 'smooth')
      .style('lineWidth', 2);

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

  // 计算当前指数和变化
  const currentIndex = data[data.length - 1]?.index || 0;
  const previousIndex = data[data.length - 2]?.index || currentIndex;
  const change = currentIndex - previousIndex;
  const changePercent = previousIndex > 0 ? ((change / previousIndex) * 100) : 0;
  const isPositive = change >= 0;

  return (
    <Card title={title}>
      <IndexHeader>
        <Statistic
          value={currentIndex}
          precision={2}
          valueStyle={{ 
            color: isPositive ? '#52c41a' : '#ff4d4f',
            fontSize: '24px'
          }}
          prefix={isPositive ? <RiseOutlined /> : <FallOutlined />}
          suffix={
            <span style={{ 
              fontSize: '14px', 
              color: isPositive ? '#52c41a' : '#ff4d4f' 
            }}>
              ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
            </span>
          }
        />
      </IndexHeader>
      <ChartContainer height={height} ref={chartRef} />
    </Card>
  );
};