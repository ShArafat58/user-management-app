import { useState } from 'react'

export default function Register({ goLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const submit = async () => {
    setError('');
    if (!name || !email || !password) { setError('All fields are required.'); return; }
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setDone(true);
    else if (data.error === 'EMAIL_EXISTS') setError('This email is already registered.');
    else setError('Registration failed.');
  };

  if (done) return (
    <div className="container" style={{ maxWidth: 420, marginTop: 80 }}>
      <div className="alert alert-success">Registered! You can now log in.</div>
      <button className="btn btn-primary w-100" onClick={goLogin}>Go to Login</button>
    </div>
  );

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 80 }}>
      <h3 className="mb-3">Register</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="mb-3">
        <label className="form-label">Name</label>
        <input className="form-control" value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Email</label>
        <input className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Password</label>
        <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-success w-100" onClick={submit}>Register</button>
      <p className="mt-3 text-center">
        Have an account? <a href="#" onClick={(e) => { e.preventDefault(); goLogin(); }}>Login</a>
      </p>
    </div>
  );
}