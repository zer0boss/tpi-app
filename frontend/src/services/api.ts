import axios from 'axios';

// 本地类型定义
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

// API基础URL - 使用环境变量配置
function getApiBaseUrl(): string {
  // 优先使用环境变量配置的API基础URL
  const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
  if (envBaseUrl) {
    return envBaseUrl;
  }
  
  // 检查是否为生产环境
  const isProduction = import.meta.env.PROD;
  if (isProduction) {
    // 生产环境使用相对路径或环境变量配置的生产URL
    const prodBaseUrl = import.meta.env.VITE_API_BASE_URL_PROD;
    if (prodBaseUrl) {
      return prodBaseUrl;
    }
    // 默认使用/api前缀，由服务器代理处理
    return '/api';
  }
  
  // 开发环境使用智能识别
  const hostname = window.location.hostname;
  const port = window.location.port;
  
  if (hostname === 'www.zeroboss.top') {
    return `${window.location.protocol}//www.zeroboss.top:${port}/api`;
  } else if (hostname === '192.168.1.68') {
    return `${window.location.protocol}//192.168.1.68:5000/api`;
  } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${window.location.protocol}//${hostname}:5000/api`;
  } else {
    // 对于其他IP地址，使用相同的主机名和5000端口
    return `${window.location.protocol}//${hostname}:5000/api`;
  }
}

const API_BASE_URL = getApiBaseUrl();

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 增加超时时间到30秒
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // 统一错误处理
    if (error.response?.status === 401) {
      // 清除token，跳转登录
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API服务类
class ApiService {
  // 重试机制
  private async retry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retries > 0 && axios.isAxiosError(error)) {
        console.warn(`API请求失败，剩余重试次数: ${retries}`, error.message);
        await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒后重试
        return this.retry(fn, retries - 1);
      }
      throw error;
    }
  }

  async get<T>(endpoint: string, params?: any): Promise<T> {
    return this.retry(() => apiClient.get(endpoint, { params }));
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.retry(() => apiClient.post(endpoint, data));
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.retry(() => apiClient.put(endpoint, data));
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.retry(() => apiClient.delete(endpoint));
  }
}

export const apiService = new ApiService();
export { API_BASE_URL };