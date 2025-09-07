import React from 'react';
import { Button as AntButton } from 'antd';
import styled, { css } from 'styled-components';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'middle' | 'large';
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const StyledButton = styled(AntButton)<{ $variant: string; $fullWidth?: boolean }>`
  ${({ $variant }) => {
    switch ($variant) {
      case 'secondary':
        return css`
          background: #f8f9ff;
          border-color: #667eea;
          color: #667eea;
          
          &:hover {
            background: #667eea;
            border-color: #667eea;
            color: white;
          }
        `;
      case 'danger':
        return css`
          background: #ff4d4f;
          border-color: #ff4d4f;
          
          &:hover {
            background: #ff7875;
            border-color: #ff7875;
          }
        `;
      case 'ghost':
        return css`
          background: transparent;
          border-color: #667eea;
          color: #667eea;
          
          &:hover {
            border-color: #5a6fd8;
            color: #5a6fd8;
          }
        `;
      default:
        return css`
          background: #667eea;
          border-color: #667eea;
          
          &:hover {
            background: #5a6fd8;
            border-color: #5a6fd8;
          }
        `;
    }
  }}
  
  ${({ $fullWidth }) => $fullWidth && css`
    width: 100%;
  `}
  
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
`;

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  children,
  ...props
}) => {
  const antdType = variant === 'primary' ? 'primary' : 'default';
  
  return (
    <StyledButton
      type={antdType}
      $variant={variant}
      $fullWidth={fullWidth}
      {...props}
    >
      {children}
    </StyledButton>
  );
};