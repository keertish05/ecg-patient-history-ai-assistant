import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Activity, MessageCircle, UploadCloud, ArrowUpRight, CalendarDays } from 'lucide-react'
import { getPatients } from '../api/patients'
import { asArray, patientId, patientName, getRecords, getDate, getSuper, getPredictionLabel, formatDate } from '../utils/data'
import { usePatient } from '../context/PatientContext'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function Dashboard() {
  const [patients,setPatients] = useState([]); const [records,setRecords] = useState([]); const [loading,setLoading] = useState(true); const [error,setError] = useState('')
  const navigate = useNavigate(); const {setSelectedPatient} = usePatient()
  useEffect(() => { getPatients().then(raw => {
    const list=asArray(raw); setPatients(list)
    const recent=[]
    list.forEach(p => getRecords(p).forEach(r => recent.push({...r,_patient:p})))
    setRecords(recent.sort((a,b)=>new Date(getDate(b)||0)-new Date(getDate(a)||0)).slice(0,5))
  }).catch(e=>setError(e.userMessage||'Unable to load dashboard data.')).finally(()=>setLoading(false)) },[])
  const openPatient = p => {setSelectedPatient(p); navigate(`/patients/${encodeURIComponent(patientId(p))}`)}
  return <div className="page-stack">
    <section className="welcome-row"><div><div className="eyebrow teal">PATIENT OVERVIEW</div><h2>Good to see you.</h2><p>Review patient records and ECG activity from one clinical workspace.</p></div><button className="btn btn-primary" onClick={()=>navigate('/ecg-upload')}><UploadCloud size={17}/> Upload ECG</button></section>
    {error && <div className="alert error">{error}</div>}
    {loading ? <LoadingSpinner label="Loading patient overview…"/> : <>
      <div className="stats-grid"><StatCard label="Registered patients" value={patients.length} detail="Retrieved from patient API" icon={Users}/><StatCard label="ECG records" value={records.length ? records.length : '—'} detail={records.length ? 'Records present in returned patient data' : 'Not available from listing response'} icon={Activity} tone="teal"/><StatCard label="Recent activity" value={records.length} detail="Latest records available in listing response" icon={CalendarDays} tone="violet"/><StatCard label="AI assistant" value="Ready" detail="Uses the connected backend agent" icon={MessageCircle} tone="green"/></div>
      <div className="content-grid"><section className="panel recent-panel"><div className="panel-heading"><div><h3>Recent ECG activity</h3><p>Based only on records returned by the patient listing endpoint</p></div><button className="text-button" onClick={()=>navigate('/patients')}>All patients <ArrowUpRight size={15}/></button></div>
        {records.length ? <div className="table-scroll"><table><thead><tr><th>Patient</th><th>ECG date</th><th>Prediction summary</th><th></th></tr></thead><tbody>{records.map((r,i)=><tr key={r.ecg_id||r.id||i}><td><strong>{patientName(r._patient)}</strong><small>{patientId(r._patient)}</small></td><td>{formatDate(getDate(r))}</td><td>{getSuper(r) ? (Array.isArray(getSuper(r)) ? getSuper(r).map(getPredictionLabel).join(', ') : getPredictionLabel(getSuper(r))) : 'Not available'}</td><td><button className="icon-button" onClick={()=>openPatient(r._patient)} aria-label="Open patient"><ArrowUpRight size={16}/></button></td></tr>)}</tbody></table></div> : <EmptyState title="No recent ECG records" message="The patients endpoint did not provide ECG records. Open a patient to retrieve their history."/ >}
      </section><section className="panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Continue your clinical workflow</p></div></div><button className="quick-action" onClick={()=>navigate('/patients')}><span className="quick-icon"><Users size={18}/></span><span><b>Browse patients</b><small>Find a patient and review their records</small></span><ArrowUpRight size={17}/></button><button className="quick-action" onClick={()=>navigate('/ecg-upload')}><span className="quick-icon"><UploadCloud size={18}/></span><span><b>Analyze an ECG</b><small>Upload a paired .hea and .dat recording</small></span><ArrowUpRight size={17}/></button><button className="quick-action" onClick={()=>navigate('/assistant')}><span className="quick-icon"><MessageCircle size={18}/></span><span><b>Ask the AI assistant</b><small>Explore patient history with the backend agent</small></span><ArrowUpRight size={17}/></button></section></div>
    </>}
  </div>
}
