import React from 'react';
import { ConfigProvider, theme, App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './stores/appStore';
import { Layout } from './components/layout/Layout';
import { MainSider } from './components/layout/MainSider';
import { MainHeader } from './components/layout/MainHeader';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { PriceIndex } from './pages/PriceIndex';
import { Admin } from './pages/Admin';
import { TestPage } from './pages/TestPage';
import { IconTestPage } from './pages/IconTest';
import './styles/global.css';

// 创建Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5分钟
      refetchOnWindowFocus: false,
    },
  },
});

// Ant Design主题配置
const antdTheme = {
  token: {
    colorPrimary: '#667eea',
    borderRadius: 6,
    colorBgContainer: '#ffffff',
  },
};

function App() {
  const { theme: currentTheme } = useAppStore();

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider 
        theme={{
          ...antdTheme,
          algorithm: currentTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
        }}
      >
        <AntdApp>
          <Router>
            <Layout
              sider={<MainSider />}
              header={<MainHeader />}
            >
              <Routes>
                <Route path="/" element={<Navigate to="/test" replace />} />
                <Route path="/test" element={<TestPage />} />
                <Route path="/icons" element={<IconTestPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/products" element={<Products />} />
                <Route path="/price-index" element={<PriceIndex />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </Layout>
          </Router>
        </AntdApp>
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
