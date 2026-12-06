import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getToken = () => localStorage.getItem('adminToken');
export const setToken = (t) => (t ? localStorage.setItem('adminToken', t) : localStorage.removeItem('adminToken'));
api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
export const errMsg = (e) => e?.response?.data?.error || e?.message || 'Something went wrong';
export default api;
