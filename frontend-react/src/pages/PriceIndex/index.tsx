import React from 'react';
import { Alert } from 'antd';
import { Card } from '../../components/common/Card';

export const PriceIndex: React.FC = () => {
  return (
    <div>
      <Card title="价格指数分析">
        <Alert
          message="价格指数功能"
          description="价格指数分析、趋势预测、数据报表功能正在开发中..."
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};