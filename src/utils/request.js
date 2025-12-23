import axios from 'axios';

// 创建 axios 实例
const service = axios.create({
  baseURL: '', // 使用 vite 代理
  timeout: 5000
});

// 请求拦截器：自动添加 Token
service.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`; 
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器：处理 API 统一返回结构
service.interceptors.response.use(
  response => {
    const res = response.data;
    // 假设后端成功状态码是 200 (ApiResponse.ok)
    if (res.code && res.code !== 200) {
      alert(res.message || 'Error');
      return Promise.reject(new Error(res.message || 'Error'));
    } else {
      return res.data;
    }
  },
  error => {
    console.error('err' + error);
    alert(error.response?.data?.message || '请求失败');
    return Promise.reject(error);
  }
);

export default service;