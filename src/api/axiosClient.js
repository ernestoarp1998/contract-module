import axios from 'axios';

const BASE_URL = 'https://contract-services-dev.novabank.global/contract-provider';

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('contract_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Error de red';
    return Promise.reject(new Error(msg));
  }
);

export default axiosClient;
