import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, LogOut, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState('pending');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadDoctors(nextStatus = status) {
    setLoading(true); setError('');
    try { const data = await api.adminDoctors(nextStatus); setDoctors(data.doctors || []); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadDoctors(status); }, [status]);

  async function review(doctorId, action) {
    const prompt = action === 'reject' && !notes[doctorId]?.trim()
      ? 'Please enter a reason for rejecting this doctor.' : '';
    if (prompt) { setError(prompt); return; }
    setBusyId(doctorId); setError(''); setNotice('');
    try {
      const result = await api.reviewDoctor(doctorId, action, notes[doctorId] || '');
      setNotice(result.message); await loadDoctors(status);
    } catch (e) { setError(e.message); }
    finally { setBusyId(null); }
  }

  return <div className="admin-page">
    <header className="admin-header"><div className="admin-brand"><span><ShieldCheck size={22}/></span><div><strong>Sweety Admin</strong><small>DOCTOR VERIFICATION</small></div></div><div className="admin-user"><span>{user?.name} · Administrator</span><button onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
    <main className="admin-main">
      <div className="admin-title"><div><span className="section-kicker">ADMINISTRATION</span><h1>Doctor verification</h1><p>Review professional profiles before they become visible in the patient directory.</p></div><button className="admin-refresh" onClick={() => loadDoctors()} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
      <div className="admin-tabs">{['pending','verified','rejected'].map(s => <button key={s} className={status===s?'active':''} onClick={() => setStatus(s)}>{s[0].toUpperCase()+s.slice(1)}</button>)}</div>
      {error && <div className="admin-alert error">{error}</div>}{notice && <div className="admin-alert success">{notice}</div>}
      {loading ? <div className="admin-empty">Loading doctor applications…</div> : doctors.length === 0 ? <div className="admin-empty"><ClipboardCheck size={30}/><h2>No {status} applications</h2><p>Doctor applications with this status will appear here.</p></div> : <div className="admin-doctor-list">{doctors.map(d => <article className="admin-doctor-card" key={d.id}>
        <div className="admin-doctor-heading"><div className="admin-avatar">{d.name?.slice(0,1)?.toUpperCase()}</div><div><h2>{d.name}</h2><p>{d.email}</p></div><span className={`admin-status ${d.verification_status}`}>{d.verification_status}</span></div>
        <div className="admin-details"><div><small>Specialization</small><strong>{d.specialization}</strong></div><div><small>Qualifications</small><strong>{d.qualifications}</strong></div><div><small>Experience</small><strong>{d.experience_years} years</strong></div><div><small>Hospital / clinic</small><strong>{d.clinic_name || 'Not provided'}</strong></div><div><small>City</small><strong>{d.city}</strong></div><div><small>Contact</small><strong>{d.phone || 'Not provided'}</strong></div></div>
        {d.bio && <p className="admin-bio">{d.bio}</p>}
        {d.verification_note && <p className="admin-existing-note">Previous review note: {d.verification_note}</p>}
        {status !== 'verified' && <div className="admin-review"><label>Review note {status === 'pending' ? '(optional for approval, required for rejection)' : '(optional)'}<textarea rows="2" value={notes[d.id] || ''} onChange={e => setNotes(v => ({...v,[d.id]:e.target.value}))} placeholder="Record what was checked or why this application is rejected…"/></label><div><button className="admin-approve" disabled={busyId===d.id} onClick={() => review(d.id,'verify')}><CheckCircle2 size={15}/> Approve & verify</button><button className="admin-reject" disabled={busyId===d.id} onClick={() => review(d.id,'reject')}><XCircle size={15}/> Reject</button></div></div>}
      </article>)}</div>}
      <p className="admin-footnote">Only authorized administrators can access this page. Confirm the doctor's identity and professional registration with the relevant medical council before approving. This application status is not a substitute for official licence verification.</p>
    </main>
  </div>;
}
