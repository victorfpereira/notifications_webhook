const BASE = import.meta.env.VITE_API_URL ?? '';

function getToken(): string | null {
  return sessionStorage.getItem('token');
}

function headers(includeAuth = true): HeadersInit {
  const h: HeadersInit = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (includeAuth && token) (h as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  return h;
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  method?: string;
  body?: Record<string, unknown>;
  skipAuth?: boolean;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, skipAuth, ...rest } = options;
  const res = await fetch(`${BASE}${path}`, {
    ...rest,
    method,
    headers: headers(!skipAuth),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? res.statusText ?? 'Erro na requisição');
  }
  return res.json() as Promise<T>;
}

export const authApi = {
  register: (data: { name: string; email: string; password: string; passwordConfirm: string }) =>
    api<import('../types').AuthResult>('/auth/register', { method: 'POST', body: data }),
  login: (data: { email: string; password: string }) =>
    api<import('../types').AuthResult>('/auth/login', { method: 'POST', body: data }),
  me: () => api<import('../types').User>('/auth/me', { method: 'POST' }),
};

export const notificationsApi = {
  my: (page: number, filter?: 'all' | 'read' | 'unread') => {
    const params = new URLSearchParams({ page: String(page) });
    if (filter && filter !== 'all') params.set('filter', filter);
    return api<import('../types').NotificationsResponse>(`/notifications/my?${params}`);
  },
  markRead: (recipientId: string) =>
    api<{ ok: boolean }>(`/notifications/my/${recipientId}/read`, { method: 'PATCH' }),
  markAllRead: () => api<{ ok: boolean }>('/notifications/my/read-all', { method: 'POST' }),
  deleteOne: (recipientId: string) =>
    api<{ ok: boolean }>(`/notifications/my/${recipientId}`, { method: 'DELETE' }),
  deleteBatch: (recipientIds: string[]) =>
    api<{ ok: boolean }>('/notifications/my/batch', { method: 'DELETE', body: { recipientIds } }),
  deleteAll: () => api<{ ok: boolean }>('/notifications/my', { method: 'DELETE' }),
  create: (data: { title: string; body: string; userIds?: string[] }) =>
    api<{ id: string; title: string; body: string; createdAt: string; recipientCount: number }>(
      '/notifications',
      { method: 'POST', body: data },
    ),
  sent: (page: number) =>
    api<import('../types').SentResponse>(`/notifications/sent?page=${page}`),
};

export const usersApi = {
  list: () => api<import('../types').User[]>('/users'),
  forNotification: () =>
    api<{ id: string; name: string; email: string }[]>('/users/for-notification'),
  get: (id: string) => api<import('../types').User>(`/users/${id}`),
  updateRole: (id: string, role: import('../types').Role) =>
    api<import('../types').User>(`/users/${id}/role`, { method: 'PATCH', body: { role } }),
};
