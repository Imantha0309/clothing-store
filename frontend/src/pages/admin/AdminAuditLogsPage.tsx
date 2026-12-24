import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type AuditLog = {
  _id?: string;
  event: string;
  entity: string;
  entity_id?: string | null;
};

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
      <h2 id="admin-audit-heading" className="font-display text-3xl font-semibold">Audit log</h2>
      {loading ? <p className="text-sm text-obsidian/70">Loading audit logs...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10">
          {logs.map((log, index) => (
            <li key={log._id ?? `${log.event}-${index}`} className="px-4 py-3">
              <p className="font-ui text-sm font-semibold text-obsidian">{log.event}</p>
              <p className="text-xs text-obsidian/70">{log.entity} {log.entity_id ?? ''}</p>
            </li>
          ))}
          {logs.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No audit log entries.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
