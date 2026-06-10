import { useState } from 'react'
import { setToken } from './api'

export default function Login({ onLogin, goRegister, notice }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setToken(data.token); onLogin(data.token); }
    else if (data.error === 'BLOCKED') setError('This account is blocked.');
    else setError('Wrong email or password.');
  };

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 80 }}>
      <h3 className="mb-3">Login</h3>
      {notice && <div className="alert alert-warning">{notice}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="mb-3">
        <label className="form-label">Email</label>
        <input className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Password</label>
        <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-primary w-100" onClick={submit}>Login</button>
      <p className="mt-3 text-center">
        No account? <a href="#" onClick={(e) => { e.preventDefault(); goRegister(); }}>Register</a>
      </p>
    </div>
  );
}