import React from 'react';
import { Card as AntCard, Spin } from 'antd';
import styled from 'styled-components';

interface CardProps {
  title?: React.ReactNode;
  children?: React.ReactNode;
  loading?: boolean;
  shadow?: 'none' | 'small' | 'medium' | 'large';
  className?: string;
  style?: React.CSSProperties;
}

const StyledCard = styled(AntCard)<{ $shadow: string }>`
  border-radius: 10px;
  border: 1px solid #f0f0f0;
  
  ${({ $shadow }) => {
    switch ($shadow) {
      case 'small':
        return 'box-shadow: 0 2px 4px rgba(0,0,0,0.05);';
      case 'medium':
        return 'box-shadow: 0 4px 6px rgba(0,0,0,0.1);';
      case 'large':
        return 'box-shadow: 0 8px 16px rgba(0,0,0,0.15);';
      default:
        return 'box-shadow: none;';
    }
  }}
  
  transition: box-shadow 0.3s ease;
  
  &:hover {
    ${({ $shadow }) => $shadow !== 'none' && 'box-shadow: 0 6px 12px rgba(0,0,0,0.15);'}
  }
  
  .ant-card-head {
    border-bottom: 1px solid #f0f0f0;
    
    .ant-card-head-title {
      font-weight: 600;
      color: #333;
    }
  }
  
  .ant-card-body {
    padding: 20px;
  }
`;

export const Card: React.FC<CardProps> = ({
  loading = false,
  shadow = 'medium',
  children,
  ...props
}) => {
  return (
    <StyledCard $shadow={shadow} {...props}>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        children
      )}
    </StyledCard>
  );
};