import React from 'react';
import { Layout as AntLayout } from 'antd';
import styled from 'styled-components';

const { Header, Content, Footer, Sider } = AntLayout;

const StyledLayout = styled(AntLayout)`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  width: 100%;
`;

const StyledHeader = styled(Header)`
  background: transparent;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  
  .logo {
    color: white;
    font-size: 24px;
    font-weight: bold;
  }
  
  .header-actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }
`;

const StyledContent = styled(Content)`
  margin: 20px;
  padding: 20px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  overflow: auto;
  min-height: calc(100vh - 120px);
  width: 100%;
  max-width: none;
`;

const StyledSider = styled(Sider)`
  background: rgba(255,255,255,0.1) !important;
  
  .ant-layout-sider-children {
    background: transparent;
  }
  
  .ant-menu {
    background: transparent;
    border: none;
    
    .ant-menu-item {
      color: rgba(255,255,255,0.8);
      margin: 4px 0;
      border-radius: 6px;
      
      &:hover {
        background: rgba(255,255,255,0.1);
        color: white;
      }
      
      &.ant-menu-item-selected {
        background: rgba(255,255,255,0.2);
        color: white;
      }
    }
  }
`;

interface LayoutProps {
  children: React.ReactNode;
  sider?: React.ReactNode;
  header?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  sider, 
  header 
}) => {
  return (
    <StyledLayout>
      {sider && (
        <StyledSider width={250} theme="light">
          {sider}
        </StyledSider>
      )}
      <AntLayout style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {header && (
          <StyledHeader>
            {header}
          </StyledHeader>
        )}
        <StyledContent>
          {children}
        </StyledContent>
      </AntLayout>
    </StyledLayout>
  );
};