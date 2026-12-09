import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, LogOut, RefreshCw, Search, Users, CheckCircle2, XCircle, ShieldCheck, UserMinus } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { todayLocal } from '../utils/dates';
import { DOCTOR_SUGGESTIONS } from '../utils/doctorSuggestions';
import GlucoseChart from '../components/GlucoseChart';
import ReportCard from '../components/ReportCard';

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [patients, setPatients] = useState([]);
  const [requests, setRequests] = useState([]);
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ specialization: '', qualifications: '', experience_years: '', clinic_name: '', city: '', bio: '', phone: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [date, setDate] = useState(todayLocal());
  const [reports, setReports] = useState(null);
  const [search, setSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingReports, setLoadingReports] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshDoctorData();
  }, []);

  async function refreshDoctorData() {
    setError('');
    try {
      const [patientData, requestData, profileData] = await Promise.all([api.doctorPatients(), api.doctorRequests(), api.doctorProfile()]);
      setPatients(patientData.patients); setRequests(requestData.requests); setProfile(profileData.profile);
      if (profileData.profile) setProfileForm({ specialization: profileData.profile.specialization || '', qualifications: profileData.profile.qualifications || '', experience_years: String(profileData.profile.experience_years ?? ''), clinic_name: profileData.profile.clinic_name || '', city: profileData.profile.city || '', bio: profileData.profile.bio || '', phone: profileData.profile.phone || '' });
      setSelectedId((current) => current && patientData.patients.some(p => String(p.id) === current) ? current : String(patientData.patients[0]?.id || ''));
    } catch (err) { setError(err.message); }
    finally { setLoadingPatients(false); }
  }

  async function saveProfile(event) {
    event.preventDefault(); setSavingProfile(true); setError('');
    try { await api.updateDoctorProfile({ ...profileForm, experience_years: Number(profileForm.experience_years) }); await refreshDoctorData(); }
    catch (err) { setError(err.message); } finally { setSavingProfile(false); }
  }

  async function respondToRequest(id, action) {
    try { await api.respondDoctorRequest(id, action); await refreshDoctorData(); }
    catch (err) { setError(err.message); }
  }

  async function disconnectPatient(patient) {
    if (!window.confirm(`End the connection with ${patient.name}? You will lose access to their glucose reports.`)) return;
    try { await api.disconnectPatient(patient.id); await refreshDoctorData(); setSelectedId(''); setReports(null); }
    catch (err) { setError(err.message); }
  }

  useEffect(() => {
    if (!selectedId) {
      setReports(null);
      return;
    }
    let cancelled = false;
    setLoadingReports(true);
    setError('');
    Promise.all([
      api.doctorPatientReport(selectedId, 'daily', date),
      api.doctorPatientReport(selectedId, 'month-to-date', date),
      api.doctorPatientReport(selectedId, 'monthly', date),
    ]).then(([daily, monthToDate, monthly]) => {
      if (!cancelled) setReports({ daily, monthToDate, monthly });
    }).catch((err) => {
      if (!cancelled) setError(err.message);
    }).finally(() => {
      if (!cancelled) setLoadingReports(false);
    });
    return () => { cancelled = true; };
  }, [selectedId, date]);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();
    return patients.filter((patient) =>
      !term || patient.name.toLowerCase().includes(term) || patient.email.toLowerCase().includes(term)
    );
  }, [patients, search]);

  const selectedPatient = patients.find((patient) => String(patient.id) === selectedId);
  const dailyReadings = reports?.daily?.readings || [];
  const summary = reports?.daily?.summary;

  return (
    <div className="doctor-page">
      <header className="doctor-header">
        <div className="doctor-brand"><Activity size={24} /><div><strong>Sweety</strong><span>DOCTOR PORTAL</span></div></div>
        <div className="doctor-header-user">
          <span>Dr. {user?.name}</span>
          
          <button className="doctor-logout" onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </header>

      <main className="doctor-main">
        <div className="doctor-intro">
          <div><span className="section-kicker">CLINICAL OVERVIEW</span><h1>Patient reports</h1><p>Review glucose records for patients assigned to your care.</p></div>
          <div className="doctor-patient-count"><Users size={20} /><strong>{patients.length}</strong><span>Assigned patients</span></div>
        </div>

        {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={() => window.location.reload()}><RefreshCw size={15}/> Retry</button></div>}

        {profile?.verification_status !== 'verified' && <div className="doctor-verification-banner"><ShieldCheck size={20}/><div><strong>{profile?.verification_status === 'rejected' ? 'Profile verification needs attention' : 'Your doctor profile is awaiting verification'}</strong><p>{profile?.verification_status === 'rejected' ? (profile.verification_note || 'Please contact the platform administrator.') : 'You can complete your dashboard, but patients will only find your profile after it has been verified.'}</p></div></div>}

        {(!profile?.specialization || !profile?.qualifications || !profile?.city) && <form className="doctor-profile-setup" onSubmit={saveProfile}><div><h2>Complete your professional profile</h2><p>Required before your profile can be verified and listed for patients.</p></div><div className="doctor-profile-fields">{[['specialization','Specialization'],['qualifications','Qualifications'],['experience_years','Years of experience'],['clinic_name','Hospital / clinic'],['city','City'],['phone','Contact number'],['bio','Professional bio']].map(([key,label])=><label key={key}>{label}{key==='bio'?<textarea rows="2" maxLength={1000} placeholder="Example: I have 8 years of experience in diabetes care and preventive health." value={profileForm[key]} onChange={e=>setProfileForm(p=>({...p,[key]:e.target.value}))}/>:<><input type={key==='experience_years'?'number':key==='phone'?'tel':'text'} list={DOCTOR_SUGGESTIONS[key]?`doctor-profile-${key}-suggestions`:undefined} autoComplete={key==='phone'?'tel':'off'} min={key==='experience_years'?0:undefined} max={key==='experience_years'?70:undefined} value={profileForm[key]} onChange={e=>setProfileForm(p=>({...p,[key]:e.target.value}))}/>{DOCTOR_SUGGESTIONS[key]&&<datalist id={`doctor-profile-${key}-suggestions`}>{DOCTOR_SUGGESTIONS[key].map(option=><option key={option} value={option}/>)}</datalist>}</>}</label>)}</div><button type="submit" disabled={savingProfile}>{savingProfile?'Saving...':'Save professional profile'}</button></form>}

        <section className="doctor-requests-panel"><div className="doctor-panel-heading"><h2>Patient connection requests</h2><span>{requests.length} pending</span></div>{requests.length ? <div className="doctor-request-grid">{requests.map(request => <article className="doctor-request-card" key={request.id}><div><strong>{request.patient_name}</strong><small>{request.patient_email}</small><p>{request.message || 'No message provided.'}</p></div><div className="doctor-request-actions"><button onClick={()=>respondToRequest(request.id,'accepted')}><CheckCircle2 size={15}/> Accept</button><button onClick={()=>respondToRequest(request.id,'rejected')}><XCircle size={15}/> Reject</button></div></article>)}</div> : <p className="doctor-muted">No pending patient requests.</p>}</section>

        <section className="doctor-layout">
          <aside className="doctor-patient-panel">
            <div className="doctor-panel-heading"><h2>My patients</h2><span>{patients.length}</span></div>
            <label className="doctor-search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients"/></label>
            {loadingPatients ? <p className="doctor-muted">Loading patients...</p> :
              filteredPatients.length ? filteredPatients.map((patient) => (
                <button key={patient.id} className={`doctor-patient-item ${selectedId === String(patient.id) ? 'selected' : ''}`} onClick={() => setSelectedId(String(patient.id))}>
                  <span className="doctor-patient-avatar">{patient.name.charAt(0).toUpperCase()}</span>
                  <span className="doctor-patient-copy"><strong>{patient.name}</strong><small>{patient.email}</small><small>{patient.reading_count} readings recorded</small></span>
                </button>
              )) : <p className="doctor-muted">No assigned patients found.</p>}
          </aside>

          <section className="doctor-report-panel">
            {!selectedPatient ? <div className="doctor-empty"><Users size={32}/><h2>No patient selected</h2><p>Patients appear here after you accept their connection requests.</p></div> :
              <>
                <div className="doctor-selected-heading">
                  <div><span className="section-kicker">PATIENT RECORD</span><h2>{selectedPatient.name}</h2><p>{selectedPatient.email}</p></div>
                  <div className="doctor-record-actions"><label className="doctor-date"><CalendarDays size={16}/><input type="date" value={date} onChange={(e) => setDate(e.target.value)}/></label><button className="doctor-disconnect" onClick={()=>disconnectPatient(selectedPatient)}><UserMinus size={14}/> Disconnect</button></div>
                </div>
                {loadingReports ? <div className="loading-card"><div className="loader-spinner"/> Loading patient reports...</div> : reports && <>
                  <div className="doctor-stats">
                    <div><span>Daily average</span><strong>{summary?.average ?? '—'} <small>mg/dL</small></strong></div>
                    <div><span>Highest today</span><strong>{summary?.highest ?? '—'} <small>mg/dL</small></strong></div>
                    <div><span>Lowest today</span><strong>{summary?.lowest ?? '—'} <small>mg/dL</small></strong></div>
                    <div><span>Readings today</span><strong>{summary?.count ?? 0} <small>/ 4</small></strong></div>
                  </div>
                  <GlucoseChart readings={dailyReadings}/>
                  <div className="doctor-report-cards">
                    <ReportCard title="Daily report" report={reports.daily}/>
                    <ReportCard title="Month to date" report={reports.monthToDate}/>
                    <ReportCard title="Previous month" report={reports.monthly}/>
                  </div>
                  <p className="doctor-disclaimer">Patient records are provided for review and should be interpreted in clinical context. Sweety is a tracking tool, not a diagnostic system.</p>
                </>}
              </>
            }
          </section>
        </section>
      </main>
    </div>
  );
}
