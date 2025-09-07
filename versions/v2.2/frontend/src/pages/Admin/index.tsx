import React from 'react';
import { Alert } from 'antd';
import { Card } from '../../components/common/Card';

export const Admin: React.FC = () => {
  return (
    <div>
      <Card title="系统管理">
        <Alert
          message="管理后台功能"
          description="用户管理、系统配置、数据监控功能正在开发中..."
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};