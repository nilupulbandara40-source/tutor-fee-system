import { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(localStorage.getItem('token')));

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      setUser(null);
      return;
    }

    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!response.ok) throw new Error('Session expired.');
        const data = await response.json();
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
      })
      .finally(() => setCheckingSession(false));
  }, [token]);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  if (checkingSession) {
    return <div className="min-h-screen flex items-center justify-center text-ink">Checking session...</div>;
  }

  if (!token) {
    return <Login onSuccess={(data) => {
      localStorage.setItem('token', data.token);
      setUser(data.user);
      setToken(data.token);
    }} />;
  }

  return user && user.role === 'student'
    ? <StudentDashboard token={token} onLogout={logout} />
    : <Dashboard token={token} onLogout={logout} />;
}
