import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { apiUrl } from '../lib/apiBase';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(apiUrl('/api/v1/auth/reset-password'), { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ email, token, password, password_confirmation: password }) });
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError((d as {message?:string}).message ?? 'Reset failed.'); return; }
    setDone(true);
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <PageMeta title="Choose new password" description="Set a new password." />
      <h1 className="font-display text-4xl font-semibold text-obsidian">New password</h1>
      {done ? <p className="mt-6 font-ui text-sm text-obsidian/80">Password updated. You can sign in now.</p> : (
        <form className="mt-8 space-y-4" onSubmit={(e) => void submit(e)}>
          <label className="block font-ui text-sm text-obsidian">Email<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="block font-ui text-sm text-obsidian">Reset token<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" value={token} onChange={(e) => setToken(e.target.value)} required /></label>
          <label className="block font-ui text-sm text-obsidian">New password<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
          <button className="min-h-11 w-full rounded-full bg-obsidian px-6 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory">Update password</button>
        </form>
      )}
    </main>
  );
}
