import { useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export default function Login({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const registering = mode === 'register';
      const res = await fetch(`${API}/api/auth/${registering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registering
          ? { username, password, name, className, contact }
          : { username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request could not be completed.');
      if (registering) {
        setMessage(data.message);
        setMode('login');
        setPassword('');
      } else {
        onSuccess(data);
      }
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Cannot reach the server. Is the backend running?' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const input = 'w-full rounded-md border border-ink/25 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold';

  return (
    <main className="min-h-screen grid md:grid-cols-2">
      {/* Chalkboard panel */}
      <section className="bg-board text-chalk p-8 md:p-14 flex flex-col justify-between">
        <p className="font-display font-semibold text-lg">Tutor Class Manager</p>
        <div className="py-10">
          <h1 className="font-display font-extrabold text-4xl md:text-6xl leading-tight">
            Every student.<br />Every month.<br />Paid and counted.
          </h1>
          <p className="mt-6 max-w-sm text-chalk/75">
            Register students, record monthly tuition fees and issue payment confirmations from one place.
          </p>
        </div>
        <p className="text-sm text-chalk/50 hidden md:block">DevOps Engineering · Group 93 · Live on Azure</p>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
          <div>
            <h2 className="font-display font-extrabold text-3xl">{mode === 'login' ? 'Sign in' : 'Create student account'}</h2>
            <p className="text-ink/65 mt-1">
              {mode === 'login' ? 'Use your tutor, admin, or student account.' : 'Register to view your student fee account.'}
            </p>
          </div>

          {message && (
            <div role="status" className="rounded-md bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-2 text-sm">
              {message}
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-md bg-red-50 border border-red-300 text-red-800 px-3 py-2 text-sm">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <>
              <label className="block">
                <span className="text-sm font-medium">Student name</span>
                <input className={input + ' mt-1'} value={name} autoComplete="name"
                  onChange={(e) => setName(e.target.value)} required />
              </label>

              <label className="block">
                <span className="text-sm font-medium">Class</span>
                <input className={input + ' mt-1'} value={className} placeholder="Grade 10"
                  onChange={(e) => setClassName(e.target.value)} required />
              </label>

              <label className="block">
                <span className="text-sm font-medium">Contact (optional)</span>
                <input className={input + ' mt-1'} value={contact} autoComplete="tel"
                  onChange={(e) => setContact(e.target.value)} />
              </label>
            </>
          )}

          <label className="block">
            <span className="text-sm font-medium">Username</span>
            <input className={input + ' mt-1'} value={username} autoComplete="username"
              onChange={(e) => setUsername(e.target.value)} required />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Password</span>
            <input className={input + ' mt-1'} type="password" value={password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'register' ? 8 : undefined}
              onChange={(e) => setPassword(e.target.value)} required />
          </label>

          <button disabled={loading}
            className="w-full rounded-md bg-board text-chalk font-semibold py-3 hover:bg-ink disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2">
            {loading ? (mode === 'login' ? 'Signing in…' : 'Creating account…') : (mode === 'login' ? 'Sign in' : 'Create account')}
          </button>

          <p className="text-center text-sm text-ink/65">
            {mode === 'login' ? 'New student?' : 'Already have an account?'}{' '}
            <button type="button" className="font-semibold text-board underline"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setMessage(''); }}>
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
