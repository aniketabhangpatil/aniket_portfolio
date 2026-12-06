import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Trash2, Pencil, Plus, Save, X, MailOpen, Mail } from 'lucide-react';
import api, { setToken, errMsg } from '../api.js';

const CONFIG = {
  projects: { label: 'Projects', main: 'title', fields: [
    { n: 'title', l: 'Title', req: 1 }, { n: 'description', l: 'Description', t: 'textarea' }, { n: 'tech', l: 'Tech (comma separated)' },
    { n: 'github_url', l: 'GitHub URL' }, { n: 'live_url', l: 'Live URL' }, { n: 'image_url', l: 'Image', t: 'image' },
    { n: 'featured', l: 'Featured', t: 'check' }, { n: 'sort_order', l: 'Order', t: 'number' }] },
  certificates: { label: 'Certificates', main: 'title', fields: [
    { n: 'title', l: 'Title', req: 1 }, { n: 'issuer', l: 'Issuer' }, { n: 'issue_date', l: 'Date' },
    { n: 'credential_url', l: 'Credential URL' }, { n: 'image_url', l: 'Image', t: 'image' }, { n: 'sort_order', l: 'Order', t: 'number' }] },
  skills: { label: 'Skills', main: 'name', fields: [
    { n: 'name', l: 'Name', req: 1 }, { n: 'category', l: 'Category' }, { n: 'level', l: 'Level (0-100)', t: 'number' }, { n: 'sort_order', l: 'Order', t: 'number' }] },
  education: { label: 'Education', main: 'degree', fields: [
    { n: 'degree', l: 'Degree', req: 1 }, { n: 'institution', l: 'Institution' }, { n: 'period', l: 'Period' },
    { n: 'description', l: 'Description', t: 'textarea' }, { n: 'sort_order', l: 'Order', t: 'number' }] },
  social_links: { label: 'Social links', main: 'platform', fields: [
    { n: 'platform', l: 'Platform (GitHub, LinkedIn, Email...)', req: 1 }, { n: 'url', l: 'URL', req: 1 }, { n: 'sort_order', l: 'Order', t: 'number' }] }
};

function Upload({ kind, value, onChange, accept }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    setBusy(true); setErr('');
    try { const r = await api.post(`/admin/upload/${kind}`, fd); onChange(r.data.url); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); e.target.value = ''; }
  };
  return (
    <div className="upload">
      {value && (kind === 'image' ? <img src={value} alt="" /> : <a href={value} target="_blank" rel="noreferrer">{value}</a>)}
      <input type="file" accept={accept} onChange={pick} disabled={busy} />
      {value && <button type="button" className="link" onClick={() => onChange('')}>Remove</button>}
      {busy && <span className="muted">Uploading...</span>}{err && <span className="error">{err}</span>}
    </div>
  );
}

function Crud({ res, flash }) {
  const cfg = CONFIG[res];
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const load = useCallback(() => api.get(`/admin/${res}`).then((r) => setRows(r.data)).catch((e) => flash(errMsg(e), true)), [res, flash]);
  useEffect(() => { setEdit(null); load(); }, [load]);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (edit.id) await api.put(`/admin/${res}/${edit.id}`, edit); else await api.post(`/admin/${res}`, edit);
      flash('Saved'); setEdit(null); load();
    } catch (x) { flash(errMsg(x), true); }
  };
  const del = async (id) => {
    if (!window.confirm('Delete this item permanently?')) return;
    try { await api.delete(`/admin/${res}/${id}`); flash('Deleted'); load(); } catch (x) { flash(errMsg(x), true); }
  };

  return (
    <div>
      <div className="row between"><h3>{cfg.label}</h3><button className="btn small" onClick={() => setEdit({ sort_order: rows.length + 1 })}><Plus size={14} /> Add</button></div>
      {edit && (
        <form className="card form" onSubmit={save}>
          {cfg.fields.map((f) => (
            <label key={f.n}><span>{f.l}</span>
              {f.t === 'textarea' ? <textarea rows={4} value={edit[f.n] ?? ''} onChange={(e) => setEdit({ ...edit, [f.n]: e.target.value })} />
                : f.t === 'check' ? <input type="checkbox" checked={!!edit[f.n]} onChange={(e) => setEdit({ ...edit, [f.n]: e.target.checked ? 1 : 0 })} />
                : f.t === 'image' ? <Upload kind="image" accept="image/*" value={edit[f.n]} onChange={(v) => setEdit({ ...edit, [f.n]: v })} />
                : <input type={f.t === 'number' ? 'number' : 'text'} required={!!f.req} value={edit[f.n] ?? ''} onChange={(e) => setEdit({ ...edit, [f.n]: e.target.value })} />}
            </label>
          ))}
          <div className="row"><button className="btn small"><Save size={14} /> Save</button><button type="button" className="btn ghost small" onClick={() => setEdit(null)}><X size={14} /> Cancel</button></div>
        </form>
      )}
      <div className="list">
        {rows.map((r) => (
          <div className="card item" key={r.id}>
            <div><strong>{r[cfg.main]}</strong><div className="muted small">#{r.sort_order}</div></div>
            <div className="row"><button className="icon" onClick={() => setEdit(r)} aria-label="Edit"><Pencil size={16} /></button><button className="icon danger" onClick={() => del(r.id)} aria-label="Delete"><Trash2 size={16} /></button></div>
          </div>
        ))}
        {!rows.length && <p className="muted">Nothing here yet.</p>}
      </div>
    </div>
  );
}

function SiteText({ flash }) {
  const [s, setS] = useState(null);
  const [pw, setPw] = useState({ current: '', next: '' });
  useEffect(() => { api.get('/site').then((r) => setS(r.data.settings)); }, []);
  if (!s) return <p className="muted">Loading...</p>;
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); try { await api.put('/admin/settings', s); flash('Site settings saved'); } catch (x) { flash(errMsg(x), true); } };
  const changePw = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/password', pw); setPw({ current: '', next: '' }); flash('Password changed'); } catch (x) { flash(errMsg(x), true); }
  };
  return (
    <div>
      <h3>Site text, profile picture and resume</h3>
      <form className="card form" onSubmit={save}>
        {[['name', 'Name'], ['title', 'Title'], ['tagline', 'Tagline'], ['email', 'Public email'], ['location', 'Location'], ['footer_text', 'Footer text']].map(([k, l]) => (
          <label key={k}><span>{l}</span><input value={s[k] ?? ''} onChange={set(k)} /></label>
        ))}
        <label><span>About</span><textarea rows={5} value={s.about ?? ''} onChange={set('about')} /></label>
        <label><span>Profile picture</span><Upload kind="image" accept="image/*" value={s.profile_image} onChange={(v) => setS({ ...s, profile_image: v })} /></label>
        <label><span>Resume (PDF)</span><Upload kind="resume" accept="application/pdf" value={s.resume_url} onChange={(v) => setS({ ...s, resume_url: v })} /></label>
        <button className="btn small"><Save size={14} /> Save all</button>
      </form>
      <h3>Change admin password</h3>
      <form className="card form" onSubmit={changePw}>
        <input type="password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
        <input type="password" placeholder="New password (10+ characters)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required minLength={10} />
        <button className="btn small">Update password</button>
      </form>
    </div>
  );
}

function Messages({ flash }) {
  const [rows, setRows] = useState([]);
  const load = useCallback(() => api.get('/admin/messages').then((r) => setRows(r.data)).catch((e) => flash(errMsg(e), true)), [flash]);
  useEffect(() => { load(); }, [load]);
  const toggle = async (m) => { await api.patch(`/admin/messages/${m.id}/read`, { is_read: !m.is_read }); load(); };
  const del = async (m) => { if (window.confirm('Delete this message?')) { await api.delete(`/admin/messages/${m.id}`); load(); } };
  return (
    <div>
      <h3>Contact messages ({rows.filter((m) => !m.is_read).length} unread)</h3>
      <div className="list">
        {rows.map((m) => (
          <div className={`card msg ${m.is_read ? '' : 'unread'}`} key={m.id}>
            <div className="row between">
              <strong>{m.subject || '(no subject)'}</strong>
              <div className="row">
                <button className="icon" onClick={() => toggle(m)} aria-label="Toggle read">{m.is_read ? <Mail size={16} /> : <MailOpen size={16} />}</button>
                <button className="icon danger" onClick={() => del(m)} aria-label="Delete"><Trash2 size={16} /></button>
              </div>
            </div>
            <p className="muted small">{m.name} · <a href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.created_at).toLocaleString()}</p>
            <p className="pre">{m.message}</p>
          </div>
        ))}
        {!rows.length && <p className="muted">No messages yet.</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const [tab, setTab] = useState('site');
  const [toast, setToast] = useState(null);
  const flash = useCallback((text, bad = false) => { setToast({ text, bad }); setTimeout(() => setToast(null), 2500); }, []);

  useEffect(() => {
    api.get('/auth/me').catch(() => { setToken(null); nav('/admin/login'); });
  }, [nav]);

  const tabs = [['site', 'Site & files'], ...Object.entries(CONFIG).map(([k, v]) => [k, v.label]), ['messages', 'Messages']];
  return (
    <div className="admin">
      <aside>
        <h2>Aniket<span>.dev</span> admin</h2>
        {tabs.map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
        <Link to="/" className="muted small">View site</Link>
        <button onClick={() => { setToken(null); nav('/admin/login'); }}><LogOut size={14} /> Log out</button>
      </aside>
      <section className="admin-main">
        {tab === 'site' && <SiteText flash={flash} />}
        {CONFIG[tab] && <Crud key={tab} res={tab} flash={flash} />}
        {tab === 'messages' && <Messages flash={flash} />}
      </section>
      {toast && <div className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</div>}
    </div>
  );
}
