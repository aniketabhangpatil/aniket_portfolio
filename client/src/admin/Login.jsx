import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api, { setToken, errMsg } from '../api.js';

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const r = await api.post('/auth/login', { email, password }); setToken(r.data.token); nav('/admin'); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="center-screen">
      <form className="card form login" onSubmit={submit}>
        <h2><Lock size={22} /> Admin login</h2>
        <input type="text" placeholder="Username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        {err && <p className="error">{err}</p>}
        <Link to="/" className="muted small">Back to site</Link>
      </form>
    </div>
  );
}
