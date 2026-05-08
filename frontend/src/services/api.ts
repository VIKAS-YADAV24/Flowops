// src/services/api.ts
const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(method: string, path: string, body?: any) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Auth
  login: (username: string, password: string) =>
    request('POST', '/auth/login', { username, password }),
  register: (data: any) => request('POST', '/auth/register', data),
  getMe: () => request('GET', '/auth/me'),

  // Workflows
  getWorkflows: () => request('GET', '/workflows'),
  getWorkflow: (id: number) => request('GET', `/workflows/${id}`),
  createWorkflow: (data: any) => request('POST', '/workflows', data),
  updateWorkflowStatus: (id: number, status: string) =>
    request('PATCH', `/workflows/${id}/status`, { status }),
  deleteWorkflow: (id: number) => request('DELETE', `/workflows/${id}`),
  getAnalytics: () => request('GET', '/workflows/analytics'),

  // Tasks
  getTasks: () => request('GET', '/tasks'),
  createTask: (data: any) => request('POST', '/tasks', data),
  updateTaskStatus: (id: number, status: string) =>
    request('PATCH', `/tasks/${id}/status`, { status }),

  // Notifications
  getNotifications: () => request('GET', '/notifications'),
  getUnreadCount: () => request('GET', '/notifications/unread-count'),
  markAsRead: (id: number) => request('PATCH', `/notifications/${id}/read`, {}),
  markAllRead: () => request('PATCH', '/notifications/mark-all-read', {}),

  // Users
  getUsers: () => request('GET', '/users'),
  getProfile: () => request('GET', '/users/me'),
};
