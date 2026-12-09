import { useEffect, useState } from 'react';
import { Activity, ArrowLeft, CheckCircle2, Clock3, MapPin, Search, Send, Stethoscope, UserRound, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function DoctorDirectory() {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState({ search: '', specialization: '', location: '' });
  const [doctors, setDoctors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [message, setMessage] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAll() {
    setLoading(true); setError('');
    try {
      const [directory, myRequests, myConnections] = await Promise.all([
        api.findDoctors(filters), api.myDoctorRequests(), api.myDoctors(),
      ]);
      setDoctors(directory.doctors); setRequests(myRequests.requests); setConnections(myConnections.connections);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadAll(); }, []);

  async function searchDoctors(event) { event.preventDefault(); await loadAll(); }
  async function sendRequest(doctor) {
    try {
      await api.requestDoctorConnection(doctor.id, message);
      setSelectedDoctor(null); setMessage(''); setNotice(`Connection request sent to ${doctor.name}.`); await loadAll();
    } catch (err) { setError(err.message); }
  }
  async function cancelRequest(id) {
    try { await api.cancelDoctorRequest(id); setNotice('Request cancelled.'); await loadAll(); }
    catch (err) { setError(err.message); }
  }
  async function disconnect(doctor) {
    if (!window.confirm(`Disconnect from ${doctor.name}? They will no longer be able to access your glucose reports.`)) return;
    try { await api.disconnectDoctor(doctor.doctor_id); setNotice('Doctor connection ended.'); await loadAll(); }
    catch (err) { setError(err.message); }
  }

  return <main className="directory-page">
    <header className="directory-header"><Link to="/" className="directory-brand"><Activity size={23}/><span><strong>Sweety</strong><small>HEALTH TRACKER</small></span></Link><div className="directory-user"><span>{user?.name}</span><button onClick={logout}>Sign out</button></div></header>
    <div className="directory-main">
      <Link to="/" className="directory-back"><ArrowLeft size={16}/> Back to glucose dashboard</Link>
      <div className="directory-heading"><span className="section-kicker">CARE CONNECTIONS</span><h1>Find your doctor</h1><p>Discover verified healthcare professionals and request a secure connection to share your glucose reports.</p></div>
      {error && <div className="error-banner" role="alert">{error}</div>}{notice && <div className="directory-notice"><CheckCircle2 size={16}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <form className="directory-filters" onSubmit={searchDoctors}>
        <label><Search size={17}/><input placeholder="Doctor name or keyword" value={filters.search} onChange={e=>setFilters(p=>({...p,search:e.target.value}))}/></label>
        <label><Stethoscope size={17}/><input placeholder="Specialization" value={filters.specialization} onChange={e=>setFilters(p=>({...p,specialization:e.target.value}))}/></label>
        <label><MapPin size={17}/><input placeholder="City / location" value={filters.location} onChange={e=>setFilters(p=>({...p,location:e.target.value}))}/></label>
        <button className="primary-button" type="submit"><Search size={16}/> Search</button>
      </form>
      <section className="directory-section"><div className="directory-section-title"><div><h2>Verified doctors</h2><p>Contact details become available after a doctor accepts your request.</p></div><span>{doctors.length} found</span></div>
        {loading ? <div className="loading-card"><div className="loader-spinner"/> Searching doctors...</div> : doctors.length ? <div className="doctor-directory-grid">{doctors.map(doctor => <article className="directory-doctor-card" key={doctor.id}>
          <div className="directory-doctor-top"><div className="directory-doctor-avatar"><UserRound size={25}/></div><span className="verified-label"><CheckCircle2 size={13}/> Verified</span></div>
          <h3>Dr. {doctor.name}</h3><strong className="directory-specialty">{doctor.specialization}</strong>
          <p className="directory-qualifications">{doctor.qualifications} · {doctor.experience_years} years experience</p>
          <p className="directory-location"><MapPin size={14}/>{doctor.clinic_name ? `${doctor.clinic_name}, ` : ''}{doctor.city}</p>
          {doctor.bio && <p className="directory-bio">{doctor.bio}</p>}
          <div className="directory-card-footer">{doctor.connection_status === 'connected' ? <span className="connected-state"><CheckCircle2 size={15}/> Connected</span> : doctor.connection_status === 'pending' ? <span className="pending-state"><Clock3 size={15}/> Request pending</span> : <button className="primary-button" onClick={()=>{setSelectedDoctor(doctor);setMessage('');}}>Request to connect <Send size={14}/></button>}</div>
        </article>)}</div> : <div className="directory-empty"><Stethoscope size={30}/><h3>No verified doctors found</h3><p>Try another name, specialization or city. New doctor profiles appear after verification.</p></div>}
      </section>
      <section className="directory-section"><div className="directory-section-title"><div><h2>Your connection requests</h2><p>Track requests you've sent to doctors.</p></div><span>{requests.filter(r=>r.status==='pending').length} pending</span></div>
        {requests.length ? <div className="directory-list">{requests.map(r=><div className="directory-list-row" key={r.id}><div><strong>Dr. {r.doctor_name}</strong><small>{r.specialization} · {r.city}</small></div><span className={`request-status ${r.status}`}>{r.status}</span>{r.status==='pending' && <button className="text-action danger" onClick={()=>cancelRequest(r.id)}>Cancel</button>}</div>)}</div> : <p className="directory-muted">You haven't sent any connection requests yet.</p>}
      </section>
      <section className="directory-section"><div className="directory-section-title"><div><h2>My doctors</h2><p>Only connected doctors can access your shared glucose reports.</p></div><span>{connections.length} connected</span></div>
        {connections.length ? <div className="directory-list">{connections.map(d=><div className="directory-list-row connection-row" key={d.doctor_id}><div><strong>Dr. {d.name}</strong><small>{d.specialization} · {d.qualifications}</small><small>{d.clinic_name || 'Clinic not provided'}, {d.city}</small><small>Contact: {d.phone || d.email}</small></div><button className="text-action danger" onClick={()=>disconnect(d)}>Disconnect</button></div>)}</div> : <p className="directory-muted">No connected doctors yet.</p>}
      </section>
    </div>
    {selectedDoctor && <div className="directory-modal-backdrop" role="presentation" onClick={()=>setSelectedDoctor(null)}><section className="directory-modal" role="dialog" aria-modal="true" aria-labelledby="request-title" onClick={e=>e.stopPropagation()}><button className="directory-modal-close" onClick={()=>setSelectedDoctor(null)} aria-label="Close"><XCircle size={20}/></button><span className="section-kicker">CONNECTION REQUEST</span><h2 id="request-title">Dr. {selectedDoctor.name}</h2><p>Send a short message explaining why you'd like to connect. Your glucose reports are shared only after the doctor accepts.</p><label className="field-label"><span>Optional message</span><textarea rows="4" maxLength="500" value={message} onChange={e=>setMessage(e.target.value)} placeholder="I'd like to connect for glucose monitoring..."/></label><button className="primary-button" onClick={()=>sendRequest(selectedDoctor)}>Send request <Send size={15}/></button></section></div>}
  </main>;
}
