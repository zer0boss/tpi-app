import React from 'react';
import { Menu, Switch } from 'antd';
import { 
  DashboardOutlined, 
  ShoppingOutlined, 
  LineChartOutlined, 
  SettingOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../stores/appStore';
import styled from 'styled-components';

const SiderContent = styled.div`
  padding: 20px 0;
  
  .logo {
    padding: 0 20px 20px;
    text-align: center;
    color: white;
    font-size: 18px;
    font-weight: bold;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    margin-bottom: 20px;
  }
  
  .theme-switch {
    padding: 20px 20px 0;
    border-top: 1px solid rgba(255,255,255,0.1);
    margin-top: 20px;
    
    .switch-label {
      color: rgba(255,255,255,0.8);
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
`;

export const MainSider: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useAppStore();

  const menuItems = [
    {
      key: '/test',
      icon: <DashboardOutlined />,
      label: '系统测试',
    },
    {
      key: '/icons',
      icon: <CheckCircleOutlined />,
      label: '图标测试',
    },
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘',
    },
    {
      key: '/products',
      icon: <ShoppingOutlined />,
      label: '产品管理',
    },
    {
      key: '/price-index',
      icon: <LineChartOutlined />,
      label: '价格指数',
    },
    {
      key: '/admin',
      icon: <SettingOutlined />,
      label: '系统管理',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleThemeChange = (checked: boolean) => {
    setTheme(checked ? 'dark' : 'light');
  };

  return (
    <SiderContent>
      <div className="logo">
        卷烟价格监测系统
      </div>
      
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
      />
      
      <div className="theme-switch">
        <div className="switch-label">
          <span>深色主题</span>
          <Switch
            checked={theme === 'dark'}
            onChange={handleThemeChange}
            size="small"
          />
        </div>
      </div>
    </SiderContent>
  );
};