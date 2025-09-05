import React, { useState, useEffect } from 'react';
import { List, Input, Badge, Typography, Space, Tag } from 'antd';
import { SearchOutlined, ShoppingOutlined } from '@ant-design/icons';
import { productService } from '../../services/productService';
import type { Product as ApiProduct } from '../../services/productService';
import styled from 'styled-components';

const { Title } = Typography;
const { Search } = Input;

interface Product extends ApiProduct {
  data: Array<{date: string; price: number; category: string}>;
}

interface ProductListProps {
  selectedProductId?: string;
  onProductSelect: (product: Product) => void;
  loading?: boolean;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  priceSegmentFilter?: string;
  manufacturerFilter?: string;
  isDistributorFilter?: string;
}

const ListContainer = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const ListHeader = styled.div`
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
`;

const ListContent = styled.div`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
`;

const ProductItem = styled.div<{ selected: boolean }>`
  padding: 8px 12px;
  cursor: pointer;
  border-left: 2px solid transparent;
  transition: all 0.2s ease;
  background: ${props => props.selected ? '#f6ffed' : 'transparent'};
  border-left-color: ${props => props.selected ? '#52c41a' : 'transparent'};
  width: 100%;
  box-sizing: border-box;
  
  &:hover {
    background: #fafafa;
  }
  
  .product-name {
    font-weight: 500;
    font-size: 13px;
    color: #262626;
    margin-bottom: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .product-brand {
    font-size: 11px;
    color: #8c8c8c;
    margin-bottom: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .price-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }
  
  .current-price {
    font-weight: 600;
    font-size: 14px;
    color: #1890ff;
  }
  
`;

const StatsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

export const ProductList: React.FC<ProductListProps> = ({
  selectedProductId,
  onProductSelect,
  loading = false,
  sortField,
  sortOrder,
  priceSegmentFilter,
  manufacturerFilter,
  isDistributorFilter
}) => {
  const [searchText, setSearchText] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, [priceSegmentFilter, manufacturerFilter, isDistributorFilter]);

  const loadProducts = async () => {
    try {
      setDataLoading(true);
      setError(null);
      console.log('🚀 开始加载完整产品数据...');
      
      // 使用完整的产品数据加载，参考传统版本
      // 构造筛选参数对象
      const filters: any = {};
      
      // 如果有筛选条件，则添加到filters对象中
      if (priceSegmentFilter) {
        filters.priceSegment = priceSegmentFilter.split(',');
      }
      if (manufacturerFilter && manufacturerFilter.length > 0) {
        filters.manufacturer = manufacturerFilter;
      }
      if (isDistributorFilter !== undefined && isDistributorFilter !== '') {
        filters.isDistributor = isDistributorFilter;
      }
      
      // 使用完整的产品数据加载，参考传统版本
      const apiProducts = await productService.getProducts(filters);
      console.log('✅ 成功获取完整产品数据:', apiProducts.products.length, '个产品');
      
      // 按照传统版本的方式处理产品数据
      const productsWithCompleteData = apiProducts.products.map(product => ({
        ...product,
        data: [
          // 提供基础的图表数据点
          {
            date: new Date().toISOString().split('T')[0],
            price: product.currentPrice,
            category: product.category
          }
        ]
      }));
      
      console.log('🎯 数据处理完成，共', productsWithCompleteData.length, '个产品');
      console.log('📊 倒挂产品数量:', productsWithCompleteData.filter(p => p.isInverted).length);
      setProducts(productsWithCompleteData);
    } catch (error) {
      console.error('💥 加载产品数据失败:', error);
      setError(error instanceof Error ? error.message : '加载数据失败');
      setProducts([]);
    } finally {
      setDataLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    (product.name.toLowerCase().includes(searchText.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchText.toLowerCase())) &&
    (priceSegmentFilter ? priceSegmentFilter.split(',').includes(product.priceSegment || '') : true) &&
    (manufacturerFilter && manufacturerFilter.length > 0 ? manufacturerFilter.some(m => product.manufacturer?.includes(m)) : true) &&
    (isDistributorFilter !== undefined && isDistributorFilter !== '' ? product.isDistributor === (isDistributorFilter === '1') : true)
  ).sort((a, b) => {
    if (!sortField || !sortOrder) return 0;
    
    let aValue: any = a[sortField as keyof Product];
    let bValue: any = b[sortField as keyof Product];
    
    // 处理字符串类型的字段
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    // 处理数字类型的字段
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    // 处理字符串类型的字段
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    }
    
    return 0;
  });

  const totalProducts = products.length;
  const invertedProducts = products.filter(p => p.isInverted).length;
  const isLoading = loading || dataLoading;

  // 如果有错误，显示错误页面
  if (error && !isLoading) {
    return (
      <ListContainer>
        <ListHeader>
          <StatsHeader>
            <Title level={4} style={{ margin: 0, color: '#ff4d4f' }}>
              <ShoppingOutlined style={{ marginRight: 8 }} />
              API连接失败
            </Title>
          </StatsHeader>
          
          <div style={{ 
            padding: '20px', 
            textAlign: 'center', 
            color: '#ff4d4f',
            backgroundColor: '#fff2f0',
            border: '1px solid #ffccc7',
            borderRadius: 4
          }}>
            <div style={{ fontSize: 16, marginBottom: 8 }}>❌ 无法连接到后端API</div>
            <div style={{ fontSize: 12, marginBottom: 16 }}>{error}</div>
            <button
              onClick={loadProducts}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: 4,
                background: '#ff4d4f',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              🔄 重试连接
            </button>
          </div>
        </ListHeader>
      </ListContainer>
    );
  }

  return (
    <ListContainer>
      <ListHeader>
        <StatsHeader>
          <Title level={4} style={{ margin: 0 }}>
            <ShoppingOutlined style={{ marginRight: 8 }} />
            产品列表
          </Title>
          <Space>
            <Badge count={totalProducts} color="#1890ff" overflowCount={999999} />
            <Badge count={invertedProducts} color="#ff4d4f" title="倒挂产品" overflowCount={999999} />
          </Space>
        </StatsHeader>
        
        <Search
          placeholder="搜索产品或品牌"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
        />
      </ListHeader>
      
      <ListContent>
        <List
          dataSource={filteredProducts}
          loading={isLoading}
          renderItem={(product) => (
            <List.Item style={{ padding: 0, border: 'none' }}>
              <ProductItem
                selected={selectedProductId === product.id}
                onClick={() => onProductSelect(product)}
              >
                <div>
                  <div className="product-name" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span>{product.name}</span>
                    <Space size={4}>
                      <span style={{ fontSize: '11px', color: '#8c8c8c' }}>{product.brand}</span>
                      {product.priceSegment && <Tag color="green" style={{ fontSize: '10px', lineHeight: '14px', height: '16px', margin: 0 }}>{product.priceSegment}档烟</Tag>}
                    </Space>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <div className="product-brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#8c8c8c' }}>批发价:</span>
                      <span style={{ fontSize: '11px', color: '#52c41a', fontWeight: 500 }}>¥{product.wholesalePrice}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {product.isInverted && <Tag color="red" style={{ fontSize: '10px', lineHeight: '14px', height: '16px', margin: 0 }}>倒挂</Tag>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '12px', color: '#8c8c8c' }}>市场价:</span>
                        <span className="current-price" style={{ fontSize: '16px' }}>¥{product.currentPrice}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ProductItem>
            </List.Item>
          )}
        />
      </ListContent>
    </ListContainer>
  );
};