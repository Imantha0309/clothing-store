function readApiBase(): string {
  const key = ['VITE', 'API', 'URL'].join('_');
  const metaEnv = (import.meta as unknown as { env?: Record<string, unknown> }).env ?? {};
  const fromMeta = metaEnv[key] as string | undefined;
  const fromProcess = typeof process !== 'undefined' ? (process.env as Record<string, string | undefined> | undefined)?.[key] : undefined;
  const raw = (fromMeta ?? fromProcess ?? '').trim();
  return raw.replace(/\/+$/, '');
}

export function apiUrl(path: string): string {
  const base = readApiBase();
  if (/^https?:\/\//i.test(path)) return path;
  if (!path.startsWith('/')) return `${base}/${path}`;
  return `${base}${path}`;
}

export function assetUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/storage/')) return apiUrl(path);
  return path;
}
