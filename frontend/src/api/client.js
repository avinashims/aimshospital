const API_BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  return localStorage.getItem('aims_admin_token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export const publicApi = {
  departments: () => api.get('/api/departments'),
  department: (slug) => api.get(`/api/departments/${slug}`),
  doctors: (params = '') => api.get(`/api/doctors${params ? `?${params}` : ''}`),
  faqs: () => api.get('/api/faqs'),
  content: (key) => api.get(`/api/content/${key}`),
  bookAppointment: (body) => api.post('/api/appointments', body),
};

export const adminApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  me: () => api.get('/api/auth/me'),
  stats: () => api.get('/api/admin/stats'),
  departments: () => api.get('/api/admin/departments'),
  saveDepartment: (data, id) =>
    id ? api.put(`/api/admin/departments/${id}`, data) : api.post('/api/admin/departments', data),
  deleteDepartment: (id) => api.delete(`/api/admin/departments/${id}`),
  doctors: () => api.get('/api/admin/doctors'),
  saveDoctor: (data, id) =>
    id ? api.put(`/api/admin/doctors/${id}`, data) : api.post('/api/admin/doctors', data),
  deleteDoctor: (id) => api.delete(`/api/admin/doctors/${id}`),
  appointments: (status) =>
    api.get(`/api/admin/appointments${status ? `?status=${status}` : ''}`),
  setAppointmentStatus: (id, status) =>
    api.patch(`/api/admin/appointments/${id}/status`, { status }),
  faqs: () => api.get('/api/admin/faqs'),
  saveFaq: (data, id) =>
    id ? api.put(`/api/admin/faqs/${id}`, data) : api.post('/api/admin/faqs', data),
  deleteFaq: (id) => api.delete(`/api/admin/faqs/${id}`),
  contentList: () => api.get('/api/admin/content'),
  saveContent: (key, data) => api.put(`/api/admin/content/${key}`, data),
};