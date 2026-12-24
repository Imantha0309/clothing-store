import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../lib/useAuth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(name, email, password);
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <PageMeta title="Create account" description="Create your Catseren account." />
      <h1 className="font-display text-4xl font-semibold text-obsidian">Create account</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => void submit(e)}>
        <label className="block font-ui text-sm text-obsidian">Name<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="block font-ui text-sm text-obsidian">Email<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="block font-ui text-sm text-obsidian">Password<input className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
        <button disabled={loading} className="min-h-11 w-full rounded-full bg-obsidian px-6 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory disabled:opacity-50">{loading ? 'Creating...' : 'Create account'}</button>
      </form>
      <p className="mt-4 font-ui text-sm">Already have an account? <Link className="text-deep-gold underline underline-offset-4" to="/login">Sign in</Link></p>
    </main>
  );
}
