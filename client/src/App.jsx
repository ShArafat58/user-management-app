import { useState } from 'react'
import Login from './Login'
import Register from './Register'
import UsersTable from './UsersTable'
import { getToken, clearToken } from './api'

export default function App() {
  const [token, setTokenState] = useState(getToken());
  const [view, setView] = useState('login');   // 'login' | 'register'
  const [notice, setNotice] = useState('');

  const handleLogin = (t) => { setTokenState(t); setNotice(''); };

  // block/delete হলে বা session শেষ হলে এখানে এসে login এ ফিরবে
  const handleLogout = (msg) => {
    clearToken();
    setTokenState(null);
    setView('login');
    setNotice(msg || '');
  };

  if (token) return <UsersTable onLogout={handleLogout} />;

  return view === 'login'
    ? <Login onLogin={handleLogin} goRegister={() => setView('register')} notice={notice} />
    : <Register goLogin={() => setView('login')} />;
}