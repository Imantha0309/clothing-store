import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type AuditLog = {
  id?: number | string;
  event: string;
  entity: string;
  entity_id?: string | null;
  data?: Record<string, unknown> | null;
  created_at?: string | null;
};

function formatDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: AuditLog[] }>('/api/v1/admin/audit-logs')
      .then((data) => {
        if (!cancelled) setLogs(data.data ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load audit logs.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-audit-heading" className="space-y-4">
      <div>
        <h2 id="admin-audit-heading" className="font-display text-3xl font-semibold">Audit log</h2>
        <p className="mt-1 text-sm text-obsidian/70">Recent admin changes (latest 100).</p>
      </div>
      {loading ? <p className="text-sm text-obsidian/70">Loading audit logs...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10 bg-white/60">
          {logs.map((log, index) => (
            <li key={String(log.id ?? `${log.event}-${index}`)} className="px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-ui text-sm font-semibold text-obsidian">{log.event}</p>
                  <p className="text-xs text-obsidian/70">
                    {log.entity}
                    {log.entity_id ? ` #${log.entity_id}` : ''}
                  </p>
                </div>
                {log.created_at ? <p className="text-xs text-obsidian/60">{formatDate(log.created_at)}</p> : null}
              </div>
              {log.data && Object.keys(log.data).length > 0 ? (
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-obsidian/[0.03] p-3 text-xs text-obsidian/75">
                  {JSON.stringify(log.data, null, 2)}
                </pre>
              ) : null}
            </li>
          ))}
          {logs.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No audit log entries.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
