import React from 'react';
import { Breadcrumb, Avatar, Dropdown, Space } from 'antd';
import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../stores/appStore';
import styled from 'styled-components';

const HeaderContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  
  .header-left {
    display: flex;
    align-items: center;
    
    .page-title {
      color: white;
      font-size: 20px;
      font-weight: 600;
      margin-left: 20px;
    }
  }
  
  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .user-info {
      color: rgba(255,255,255,0.8);
      cursor: pointer;
      
      &:hover {
        color: white;
      }
    }
  }
`;

const StyledBreadcrumb = styled(Breadcrumb)`
  .ant-breadcrumb-link {
    color: rgba(255,255,255,0.6);
  }
  
  .ant-breadcrumb-separator {
    color: rgba(255,255,255,0.4);
  }
`;

export const MainHeader: React.FC = () => {
  const location = useLocation();
  const { user } = useAppStore();

  // 页面标题映射
  const pageTitles: Record<string, { title: string; breadcrumb: string[] }> = {
    '/dashboard': { title: '仪表盘', breadcrumb: ['首页', '仪表盘'] },
    '/products': { title: '产品管理', breadcrumb: ['首页', '产品管理'] },
    '/price-index': { title: '价格指数', breadcrumb: ['首页', '价格指数'] },
    '/admin': { title: '系统管理', breadcrumb: ['首页', '系统管理'] },
  };

  const currentPage = pageTitles[location.pathname] || { title: 'TPI系统', breadcrumb: ['首页'] };

  // 用户菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const handleUserMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'logout':
        // 处理退出登录
        console.log('退出登录');
        break;
      case 'profile':
        console.log('个人资料');
        break;
      case 'settings':
        console.log('设置');
        break;
    }
  };

  return (
    <HeaderContent>
      <div className="header-left">
        <StyledBreadcrumb
          items={currentPage.breadcrumb.map(item => ({ title: item }))}
        />
        <div className="page-title">{currentPage.title}</div>
      </div>
      
      <div className="header-right">
        <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
          {new Date().toLocaleString('zh-CN')}
        </div>
        
        <Dropdown
          menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Space className="user-info">
            <Avatar icon={<UserOutlined />} size="small" />
            <span>{user?.username || '管理员'}</span>
          </Space>
        </Dropdown>
      </div>
    </HeaderContent>
  );
};