const TOKEN_KEY = 'bugtrail_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

// Thin fetch wrapper: adds the auth header and turns API error responses into thrown Errors
// whose `.details` carries field-level validation messages.
async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || 'Something went wrong');
    err.status = res.status;
    err.details = data?.error?.details;
    // A 401 from a protected endpoint means the session is gone (expired/invalid
    // token): broadcast it so AuthContext can log out centrally, whatever called
    // the API. Login/register 401s are just bad credentials — the form shows them.
    if (res.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    throw err;
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  listIssues: (params) => request(`/issues?${new URLSearchParams(params)}`),
  stats: () => request('/issues/stats'),
  createIssue: (body) => request('/issues', { method: 'POST', body }),
  updateIssue: (id, body) => request(`/issues/${id}`, { method: 'PATCH', body }),
  updateStatus: (id, status) => request(`/issues/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteIssue: (id) => request(`/issues/${id}`, { method: 'DELETE' }),
};

// Mirrors the server workflow so the UI only offers legal moves (the server still enforces it).
export const TRANSITIONS = {
  open: ['in_progress', 'closed'],
  in_progress: ['open', 'resolved'],
  resolved: ['open', 'closed'],
  closed: ['open'],
};
export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const label = (s) => s.replace('_', ' ');
