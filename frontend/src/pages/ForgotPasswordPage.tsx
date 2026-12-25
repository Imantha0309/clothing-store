import { useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { apiUrl } from '../lib/apiBase';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/v1/auth/forgot-password'), { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (!res.ok) throw new Error('Could not submit request.');
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <PageMeta title="Reset password" description="Request a password reset." />
      <h1 className="font-display text-4xl font-semibold text-obsidian">Reset password</h1>
      {done ? <p className="mt-6 font-ui text-sm text-obsidian/80">If the account exists, a reset token was generated. In test mode check the server response/log flow.</p> : (
        <form className="mt-8 space-y-4" onSubmit={(e) => void submit(e)}>
          <label className="block font-ui text-sm text-obsidian">Email<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
          <button className="min-h-11 w-full rounded-full bg-obsidian px-6 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory">Send reset</button>
        </form>
      )}
    </main>
  );
}
