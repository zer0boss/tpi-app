import React, { useState, useEffect } from 'react';
import { Row, Col, Statistic, Alert, Select, Space, Button, Input } from 'antd';
import { 
  ShoppingOutlined, 
  FallOutlined, 
  ClockCircleOutlined, 
  LineChartOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined
} from '@ant-design/icons';
import { useDashboardData, usePriceIndexData } from '../../hooks/useDashboard';
import { Card as CustomCard } from '../../components/common/Card';
import { EnhancedPriceTrendChart } from '../../components/charts/EnhancedPriceTrendChart';
import { ProductList } from '../../components/product/ProductList';
import { productService } from '../../services/productService';
import styled from 'styled-components';

const DashboardContainer = styled.div`
  .stats-row {
    margin-bottom: 24px;
  }
  
  .stat-card {
    .ant-card-body {
      padding: 20px;
    }
    
    .ant-statistic {
      .ant-statistic-title {
        color: #8c8c8c;
        font-size: 14px;
        margin-bottom: 4px;
      }
      
      .ant-statistic-content {
        font-size: 24px;
        font-weight: 600;
      }
    }
  }

  .main-content {
    display: flex;
    gap: 24px;
    height: calc(100vh - 180px);
    min-height: 500px;
  }

  .product-list-section {
    flex: 0 0 400px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    height: 1100px;
  }

  .chart-section {
    flex: 1;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    height: 1100px;
  }
`;

interface SelectedProduct {
  id: string;
  name: string;
  currentPrice: number;
  wholesalePrice: number;
}

const FilterSortContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 8px;
`;

export const Dashboard: React.FC = () => {
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useDashboardData();
  const { data: priceIndexData, isLoading: priceIndexLoading } = usePriceIndexData();
  
  const [selectedProduct, setSelectedProduct] = useState<SelectedProduct | null>(null);
  const [chartHeight, setChartHeight] = useState(400);
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [priceSegmentFilter, setPriceSegmentFilter] = useState<string>('');
  const [manufacturerFilter, setManufacturerFilter] = useState<string[]>([]);
  const [manufacturers, setManufacturers] = useState<string[]>([]);
  const [isDistributorFilter, setIsDistributorFilter] = useState<string>('');

  useEffect(() => {
    const loadManufacturers = async () => {
      try {
        // 从 productService 获取生产企业列表
        const manufacturerList = await productService.getManufacturers();
        setManufacturers(manufacturerList);
      } catch (error) {
        console.error('获取生产企业列表失败:', error);
        // 如果获取失败，使用模拟数据
        const mockManufacturers = [
          '福建中烟', '湖南中烟', '云南中烟', '贵州中烟', '四川中烟',
          '湖北中烟', '安徽中烟', '浙江中烟', '江苏中烟', '上海烟草'
        ];
        setManufacturers(mockManufacturers);
      }
    };

    loadManufacturers();
  }, []);

  if (dashboardError) {
    return (
      <Alert
        message="数据加载失败"
        description="无法获取仪表盘数据，请检查网络连接或联系管理员。"
        type="error"
        showIcon
      />
    );
  }

  return (
    <DashboardContainer>

      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={24} sm={12} lg={6}>
          <CustomCard loading={dashboardLoading} className="stat-card" style={{ backgroundColor: '#fffbe6', border: '2px solid #faad14' }}>
            <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#faad14', fontWeight: 'bold' }}>①</div>
            <Statistic
              title="总产品数"
              value={dashboardData?.totalProducts || 0}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </CustomCard>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <CustomCard loading={dashboardLoading} className="stat-card" style={{ backgroundColor: '#fff1f0', border: '2px solid #ff4d4f' }}>
            <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#ff4d4f', fontWeight: 'bold' }}>②</div>
            <Statistic
              title="倒挂品规数"
              value={dashboardData?.invertedProducts || 0}
              prefix={<FallOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </CustomCard>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <CustomCard loading={priceIndexLoading} className="stat-card" style={{ backgroundColor: '#f6ffed', border: '2px solid #52c41a' }}>
            <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#52c41a', fontWeight: 'bold' }}>③</div>
            <Statistic
              title="价格指数"
              value={priceIndexData?.latest || 0}
              precision={2}
              prefix={<LineChartOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </CustomCard>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <CustomCard loading={dashboardLoading} className="stat-card" style={{ backgroundColor: '#f9f0ff', border: '2px solid #722ed1' }}>
            <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#722ed1', fontWeight: 'bold' }}>④</div>
            <Statistic
              title="最后更新"
              value={dashboardData?.lastUpdate ? new Date(dashboardData.lastUpdate).toLocaleDateString('zh-CN') : '-'}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </CustomCard>
        </Col>
      </Row>

      <div className="main-content">
        <div className="product-list-section" style={{ backgroundColor: '#ffffff', border: '2px solid #13c2c2', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#13c2c2', fontWeight: 'bold', zIndex: 10 }}>⑤</div>
          <ProductList
            selectedProductId={selectedProduct?.id}
            onProductSelect={(product) => {
              setSelectedProduct({
                id: product.id,
                name: product.name,
                currentPrice: product.currentPrice,
                wholesalePrice: product.wholesalePrice,
              });
            }}
            loading={dashboardLoading}
            sortField={sortField}
            sortOrder={sortOrder}
            priceSegmentFilter={priceSegmentFilter}
            manufacturerFilter={manufacturerFilter}
            isDistributorFilter={isDistributorFilter}
          />
        </div>
        
        <div className="chart-section" style={{ backgroundColor: '#ffffff', border: '2px solid #eb2f96', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px', color: '#eb2f96', fontWeight: 'bold', zIndex: 10 }}>⑥</div>
          <FilterSortContainer>
            <Space>
              <Select
                value={sortField}
                onChange={setSortField}
                style={{ width: 120 }}
              >
                <Select.Option value="name">名称</Select.Option>
                <Select.Option value="wholesalePrice">批发价</Select.Option>
                <Select.Option value="currentPrice">市场价</Select.Option>
                <Select.Option value="premium">溢价</Select.Option>
                <Select.Option value="companyCode">编码</Select.Option>
              </Select>
              <Button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                icon={sortOrder === 'asc' ? <SortAscendingOutlined /> : <SortDescendingOutlined />}
              >
                {sortOrder === 'asc' ? '升序' : '降序'}
              </Button>
              <Select
                value={priceSegmentFilter ? priceSegmentFilter.split(',') : []}
                onChange={(values) => setPriceSegmentFilter(values.join(','))}
                style={{ width: 160, height: 32 }}
                mode="multiple"
                placeholder="价位段"
                maxTagCount={1}
                maxTagPlaceholder={(omittedValues) => `+${omittedValues.length}...`}
              >
                <Select.Option value="1">1档烟</Select.Option>
                <Select.Option value="2">2档烟</Select.Option>
                <Select.Option value="3">3档烟</Select.Option>
                <Select.Option value="4">4档烟</Select.Option>
                <Select.Option value="5">5档烟</Select.Option>
                <Select.Option value="6">6档烟</Select.Option>
                <Select.Option value="7">7档烟</Select.Option>
                <Select.Option value="8">8档烟</Select.Option>
              </Select>
              <Select
                value={manufacturerFilter}
                onChange={setManufacturerFilter}
                style={{ width: 210, height: 32 }}
                mode="multiple"
                placeholder="生产企业"
                maxTagCount={1}
                maxTagPlaceholder={(omittedValues) => `+${omittedValues.length}...`}
              >
                {manufacturers.map(manufacturer => (
                  <Select.Option key={manufacturer} value={manufacturer}>
                    {manufacturer}
                  </Select.Option>
                ))}
              </Select>
              <Select
                value={isDistributorFilter}
                onChange={setIsDistributorFilter}
                style={{ width: 120, height: 32 }}
                placeholder="是否经销"
              >
                <Select.Option value="">是否经销</Select.Option>
                <Select.Option value="1">经销</Select.Option>
                <Select.Option value="0">未经销</Select.Option>
              </Select>
            </Space>
          </FilterSortContainer>
          
          {selectedProduct ? (
            <EnhancedPriceTrendChart
              product={selectedProduct}
              height={chartHeight}
              onHeightChange={setChartHeight}
            />
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              color: '#666',
              fontSize: '16px'
            }}>
              请从左侧选择一个产品查看价格走势
            </div>
          )}
        </div>
      </div>
    </DashboardContainer>
  );
};