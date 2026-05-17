import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const AUTH_URL = 'http://localhost:5000/auth';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important for cookies/session
});

export const authAPI = {
  getMe: () => axios.get(`${AUTH_URL}/me`, { withCredentials: true }).then(res => res.data),
  logout: () => axios.post(`${AUTH_URL}/logout`, {}, { withCredentials: true }).then(res => res.data),
  loginUrl: `${AUTH_URL}/login`,
};

export const scanAPI = {
  listRepos: (page = 1) => api.get(`/repos?page=${page}`).then(res => res.data),
  triggerScan: (repoUrl) => api.post('/scan', { repo_url: repoUrl }).then(res => res.data),
  getScan: (scanId) => api.get(`/scan/${scanId}`).then(res => res.data),
  getMyScans: () => api.get('/my-scans').then(res => res.data),
};

export const reportAPI = {
  getPublicReport: (owner, repo) => api.get(`/report/${owner}/${repo}`).then(res => res.data),
};

export default api;
