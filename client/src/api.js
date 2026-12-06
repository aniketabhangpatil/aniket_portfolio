import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getToken = () => localStorage.getItem('adminToken');
export const setToken = (t) => (t ? localStorage.setItem('adminToken', t) : localStorage.removeItem('adminToken'));
api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
export const errMsg = (e) => {
  const error = e?.response?.data?.error;

  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    return error.message || 'Something went wrong';
  }

  return e?.message || 'Something went wrong';
};
export default api;
