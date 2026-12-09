import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ArrowUpRight, Users } from 'lucide-react'
import { getPatients } from '../api/patients'
import { asArray, patientId, patientName, display } from '../utils/data'
import { usePatient } from '../context/PatientContext'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function Patients() {
  const [patients,setPatients]=useState([]); const [query,setQuery]=useState(''); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  const navigate=useNavigate(); const {setSelectedPatient}=usePatient()
  useEffect(()=>{getPatients().then(raw=>setPatients(asArray(raw))).catch(e=>setError(e.userMessage||'Unable to retrieve patients.')).finally(()=>setLoading(false))},[])
  const filtered=useMemo(()=>patients.filter(p=>`${patientId(p)} ${patientName(p)}`.toLowerCase().includes(query.toLowerCase())),[patients,query])
  const open=p=>{setSelectedPatient(p);navigate(`/patients/${encodeURIComponent(patientId(p))}`)}
  return <div className="page-stack"><section className="page-intro"><div><h2>Patient directory</h2><p>Search and select a patient to review their ECG history.</p></div><div className="count-chip"><Users size={15}/>{patients.length} patients</div></section>
    <section className="panel"><div className="search-row"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by patient ID or name…"/></div><span className="muted-text">{filtered.length} results</span></div>
      {error&&<div className="alert error">{error}</div>}{loading?<LoadingSpinner label="Retrieving patients…"/>:filtered.length?<div className="table-scroll"><table><thead><tr><th>Patient</th><th>Patient ID</th><th>Age</th><th>Sex</th><th>Action</th></tr></thead><tbody>{filtered.map((p,i)=><tr key={patientId(p)||i}><td><div className="patient-cell"><span className="patient-avatar">{patientName(p).slice(0,1).toUpperCase()}</span><strong>{patientName(p)}</strong></div></td><td><span className="id-text">{patientId(p)}</span></td><td>{display(p.age)}</td><td>{display(p.sex||p.gender)}</td><td><button className="btn btn-small btn-outline" onClick={()=>open(p)}>View record <ArrowUpRight size={14}/></button></td></tr>)}</tbody></table></div>:<EmptyState title={query?'No matching patients':'No patients returned'} message={query?'Try a different patient name or ID.':'The backend returned no patient records.'}/>}
    </section>
  </div>
}
