export const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    const custom = localStorage.getItem('tf_admin_api_url');
    if (custom && custom.trim()) return custom.trim().replace(/\/+$/, '');
    if (API_URL) return API_URL.replace(/\/+$/, '');
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return `${window.location.origin}/api/v1`;
    }
  }
  return (API_URL || 'http://localhost:4000/api/v1').replace(/\/+$/, '');
}

export async function adminFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('tf_admin_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const baseUrl = getApiUrl();
  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  } catch {
    throw new Error('BACKEND_UNREACHABLE');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || `Error ${res.status}`);
  return data as T;
}
