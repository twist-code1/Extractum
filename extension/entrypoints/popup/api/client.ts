import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

apiClient.interceptors.request.use( async (config) => {
  const { accessToken } = await browser.storage.local.get('accessToken');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await browser.storage.local.remove('accessToken')
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);