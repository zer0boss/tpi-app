import React from 'react';
import { Alert } from 'antd';
import { Card } from '../../components/common/Card';

export const Products: React.FC = () => {
  return (
    <div>
      <Card title="产品管理">
        <Alert
          message="产品管理功能"
          description="产品列表、搜索筛选、编辑管理功能正在开发中..."
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};