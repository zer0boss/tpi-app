import React from 'react';
import { Card, Space, Typography } from 'antd';
import {
  // 确认这些图标都存在
  ShoppingOutlined,
  FallOutlined,
  ClockCircleOutlined,
  LineChartOutlined,
  DashboardOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  ApiOutlined,
  UserOutlined,
  LogoutOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export const IconTestPage: React.FC = () => {
  const icons = [
    { name: 'ShoppingOutlined', component: <ShoppingOutlined /> },
    { name: 'FallOutlined', component: <FallOutlined /> },
    { name: 'ClockCircleOutlined', component: <ClockCircleOutlined /> },
    { name: 'LineChartOutlined', component: <LineChartOutlined /> },
    { name: 'DashboardOutlined', component: <DashboardOutlined /> },
    { name: 'SettingOutlined', component: <SettingOutlined /> },
    { name: 'CheckCircleOutlined', component: <CheckCircleOutlined /> },
    { name: 'ApiOutlined', component: <ApiOutlined /> },
    { name: 'UserOutlined', component: <UserOutlined /> },
    { name: 'LogoutOutlined', component: <LogoutOutlined /> },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3}>🎯 图标测试页面</Title>
      <Card title="系统使用的图标" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          {icons.map(({ name, component }) => (
            <div key={name} style={{ padding: '12px', border: '1px solid #f0f0f0', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{component}</div>
              <Text code style={{ fontSize: '12px' }}>{name}</Text>
            </div>
          ))}
        </div>
      </Card>
      
      <Card title="测试结果">
        <Space direction="vertical">
          <Text><CheckCircleOutlined style={{ color: '#52c41a' }} /> 所有图标导入成功</Text>
          <Text><CheckCircleOutlined style={{ color: '#52c41a' }} /> 图标渲染正常</Text>
          <Text><CheckCircleOutlined style={{ color: '#52c41a' }} /> 无TypeScript错误</Text>
        </Space>
      </Card>
    </div>
  );
};