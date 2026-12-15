import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export default function StudentDashboard({ token, onLogout }) {
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/api/student/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Could not load student account.');
        setAccount(data);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div role="alert" className="card max-w-md p-6 text-red-800">{error}</div>
      </main>
    );
  }

  if (!account) {
    return <div className="min-h-screen flex items-center justify-center text-ink">Loading student account...</div>;
  }

  const { student, payments } = account;

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-board text-chalk px-6 py-4 flex justify-between items-center shadow-sm">
        <div>
          <div className="font-display text-xl font-bold">Tutor Class Manager</div>
          <div className="text-xs text-chalk/60">Student account</div>
        </div>
        <button onClick={onLogout} className="rounded-md border border-chalk/40 px-3 py-1.5 text-sm hover:bg-chalk/10">
          Sign out
        </button>
      </header>

      <main className="mx-auto max-w-4xl p-6 md:p-8">
        <h1 className="font-display text-4xl font-extrabold text-ink">My account</h1>
        <p className="mt-2 text-ink/60">Your student details and fee payments.</p>

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-ink/55">Student</p>
            <p className="mt-2 text-xl font-bold text-ink">{student.name}</p>
            <p className="text-sm text-ink/60">{student.className}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/55">Monthly fee</p>
            <p className="mt-2 text-xl font-bold text-ink">
              {student.monthlyFee > 0 ? `LKR ${student.monthlyFee.toLocaleString()}` : 'Not assigned'}
            </p>
            {student.monthlyFee <= 0 && <p className="mt-1 text-sm text-amber-700">Your tutor will set this shortly.</p>}
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/55">Paid this month</p>
            <p className="mt-2 text-xl font-bold text-ink">LKR {student.totalPaid.toLocaleString()}</p>
            <p className="text-sm text-ink/60">Status: {student.status}</p>
          </div>
        </section>

        <section className="card mt-6 overflow-hidden">
          <div className="border-b border-ink/10 p-5">
            <h2 className="font-display text-2xl font-bold text-ink">My payments</h2>
          </div>
          {payments.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-ink/5 text-ink/70">
                  <tr>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-ink/10">
                      <td className="p-4 font-medium text-ink">LKR {payment.amount.toLocaleString()}</td>
                      <td className="p-4 text-ink/70">{payment.paymentMethod}</td>
                      <td className="p-4 text-ink/70">{payment.paymentDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-sm text-ink/60">No payments have been recorded yet.</p>
          )}
        </section>
      </main>
    </div>
  );
}
