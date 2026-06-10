import { useState, useEffect, useRef } from 'react'
import { authedFetch } from './api'

// তারিখ সুন্দর করে দেখানো
function fmt(dt) {
  if (!dt) return '—';
  return new Date(dt).toLocaleString();
}

// status অনুযায়ী রঙিন badge
function StatusBadge({ status }) {
  const map = { active: 'bg-success', blocked: 'bg-danger', unverified: 'bg-secondary' };
  return <span className={`badge ${map[status] || 'bg-secondary'}`}>{status}</span>;
}

export default function UsersTable({ onLogout }) {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const headerRef = useRef(null);

  // auth fail হলে কী বার্তা দেখাব
  const authMessage = (code) => {
    if (code === 'BLOCKED') return 'Your account has been blocked.';
    if (code === 'NO_USER') return 'Your account no longer exists.';
    return 'Your session has ended. Please log in again.';
  };

  // user list লোড করা
  const load = async () => {
    try {
      const res = await authedFetch('/users');
      const data = await res.json();
      setUsers(data);
      // delete হয়ে যাওয়া user এর selection বাদ দাও
      setSelected(prev => {
        const ids = new Set(data.map(u => u.id));
        return new Set([...prev].filter(id => ids.has(id)));
      });
    } catch (e) {
      if (e.auth) onLogout(authMessage(e.code));   // block/delete হলে login এ ফেরত
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // কিছু (সব নয়) select থাকলে header checkbox কে "মাঝামাঝি" দেখাও
  useEffect(() => {
    if (headerRef.current)
      headerRef.current.indeterminate = selected.size > 0 && selected.size < users.length;
  }, [selected, users]);

  const toggleOne = (id) => setSelected(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const toggleAll = () => setSelected(prev =>
    prev.size === users.length ? new Set() : new Set(users.map(u => u.id))
  );

  // toolbar action — শেষে load() করে refresh (নিজেকে block/delete করলে এখানেই ধরা পড়বে)
  const action = async (path, body) => {
    try {
      await authedFetch(path, { method: 'POST', body: JSON.stringify(body || {}) });
      await load();
    } catch (e) {
      if (e.auth) onLogout(authMessage(e.code));
    }
  };

  const ids = [...selected];
  const hasSelection = ids.length > 0;

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">User Management</h4>
        <button className="btn btn-outline-dark btn-sm" onClick={() => onLogout()}>Logout</button>
      </div>

      {/* Toolbar — সবসময় দেখা যাবে, শুধু enable/disable বদলায় */}
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-warning" disabled={!hasSelection}
          onClick={() => action('/users/block', { ids })}>
          Block
        </button>
        <button className="btn btn-outline-secondary" title="Unblock" disabled={!hasSelection}
          onClick={() => action('/users/unblock', { ids })}>
          <i className="bi bi-unlock"></i>
        </button>
        <button className="btn btn-outline-danger" title="Delete" disabled={!hasSelection}
          onClick={() => action('/users/delete', { ids })}>
          <i className="bi bi-trash"></i>
        </button>
        <button className="btn btn-outline-danger" title="Delete unverified"
          onClick={() => action('/users/delete-unverified')}>
          <i className="bi bi-person-x"></i>
        </button>
      </div>

      {/* Table */}
      <table className="table table-hover table-bordered bg-white align-middle">
        <thead className="table-light">
          <tr>
            <th style={{ width: 40 }}>
              <input ref={headerRef} type="checkbox" className="form-check-input"
                checked={users.length > 0 && selected.size === users.length}
                onChange={toggleAll} />
            </th>
            <th>Name</th>
            <th>Email</th>
            <th>Last login</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>
                <input type="checkbox" className="form-check-input"
                  checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} />
              </td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{fmt(u.last_login_at)}</td>
              <td><StatusBadge status={u.status} /></td>
            </tr>
          ))}
          {users.length === 0 && !loading && (
            <tr><td colSpan="5" className="text-center text-muted">No users.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}