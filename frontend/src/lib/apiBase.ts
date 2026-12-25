const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';

export const API_BASE_URL = raw.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (!path.startsWith('/')) return `${API_BASE_URL}/${path}`;
  return `${API_BASE_URL}${path}`;
}
