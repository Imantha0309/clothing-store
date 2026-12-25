import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../lib/useAuth';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <PageMeta title="Login" description="Sign in to your Catseren account." />
      <h1 className="font-display text-4xl font-semibold text-obsidian">Sign in</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => void submit(e)}>
        <label className="block font-ui text-sm text-obsidian">Email<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="block font-ui text-sm text-obsidian">Password<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
        <button disabled={loading} className="min-h-11 w-full rounded-full bg-obsidian px-6 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory disabled:opacity-50">{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className="mt-4 flex justify-between font-ui text-sm">
        <Link className="text-deep-gold underline underline-offset-4" to="/register">Create account</Link>
        <Link className="text-deep-gold underline underline-offset-4" to="/forgot-password">Forgot password</Link>
      </div>
    </main>
  );
}
