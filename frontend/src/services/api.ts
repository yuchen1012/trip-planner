import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { message } from 'ant-design-vue';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const ENABLE_LOGGING = import.meta.env.VITE_ENABLE_API_LOGGING === 'true';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (ENABLE_LOGGING) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (ENABLE_LOGGING) {
      console.log(`[API Response] ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const errorData = error.response?.data as { message?: string; errorCode?: string };
    
    let errorMessage = '请求失败，请稍后重试';
    
    if (status === 400) {
      errorMessage = errorData?.message || '请求参数错误';
    } else if (status === 401) {
      errorMessage = '未授权访问，请重新登录';
      localStorage.removeItem('auth_token');
    } else if (status === 404) {
      errorMessage = '请求的资源不存在';
    } else if (status === 500) {
      errorMessage = '服务器错误，请稍后重试';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = '请求超时，请检查网络连接';
    } else if (!navigator.onLine) {
      errorMessage = '网络连接已断开，请检查网络设置';
    } else {
      errorMessage = errorData?.message || error.message || '未知错误';
    }
    
    message.error(errorMessage);
    console.error('[API Response Error]', error);
    
    return Promise.reject(error);
  }
);

export default api;
