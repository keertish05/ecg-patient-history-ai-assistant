import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, FileText, UploadCloud, MessageCircle } from 'lucide-react'
import { getPatientHistory } from '../api/patients'
import { usePatient } from '../context/PatientContext'
import { asArray, patientId, patientName, display, getRecords, getNotes, getDate, getSuper, getSub, formatDate } from '../utils/data'
import ECGPredictionCard from '../components/ECGPredictionCard'
import ECGChart from '../components/ECGChart'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function PatientDetails() {
  const {patientId: routeId}=useParams(); const navigate=useNavigate(); const {selectedPatient,setSelectedPatient}=usePatient()
  const [history,setHistory]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  const id=routeId||patientId(selectedPatient)
  useEffect(()=>{if(!id||id==='Not available'){setLoading(false);return}getPatientHistory(id).then(data=>{setHistory(data);const p=data?.patient||data?.patient_details||data?.demographics;if(p)setSelectedPatient(p)}).catch(e=>setError(e.userMessage||'Unable to retrieve patient history.')).finally(()=>setLoading(false))},[id])
  const patient=history?.patient||history?.patient_details||history?.demographics||selectedPatient
  const records=getRecords(history); const notes=getNotes(history)
  if(loading)return <LoadingSpinner label="Loading patient history…"/>
  if(!id||id==='Not available')return <EmptyState title="Select a patient first" message="Open the patient directory and select a patient to view their history."/>
  return <div className="page-stack"><button className="back-button" onClick={()=>navigate('/patients')}><ArrowLeft size={16}/> Back to patients</button>
    {error&&<div className="alert error">{error}</div>}
    <section className="patient-hero"><div className="patient-avatar large">{patientName(patient).slice(0,1).toUpperCase()}</div><div className="patient-hero-copy"><div className="eyebrow teal">PATIENT RECORD</div><h2>{patientName(patient)}</h2><p>Patient ID: <b>{routeId||patientId(patient)}</b></p></div><div className="hero-actions"><button className="btn btn-outline" onClick={()=>navigate('/ecg-upload')}><UploadCloud size={16}/> Upload ECG</button><button className="btn btn-primary" onClick={()=>navigate('/assistant')}><MessageCircle size={16}/> Ask assistant</button></div></section>
    <div className="detail-stats"><div><span>Age</span><b>{display(patient?.age)}</b></div><div><span>Sex</span><b>{display(patient?.sex||patient?.gender)}</b></div><div><span>ECG records</span><b>{records.length}</b></div><div><span>Clinical notes</span><b>{notes.length}</b></div></div>
    <section className="panel"><div className="panel-heading"><div><h3>ECG history</h3><p>Historical model outputs. Differences do not establish disease progression.</p></div><span className="count-chip"><CalendarDays size={15}/>{records.length} records</span></div>
      {records.length? <div className="history-list">{records.map((r,i)=><article className="history-record" key={r.ecg_id||r.id||i}><div className="timeline-dot"/><div className="history-record-head"><div><strong>{display(r.ecg_id||r.id||r.record_id)}</strong><span>{formatDate(getDate(r))}</span></div><span className="record-tag">AI prediction</span></div><div className="prediction-grid"><ECGPredictionCard title="Superclass predictions" predictions={getSuper(r)}/><ECGPredictionCard title="Subclass predictions" predictions={getSub(r)}/></div><div className="panel chart-panel"><div className="panel-heading"><div><h3>Prediction probability</h3><p>Superclass values, when supplied by the API</p></div></div><ECGChart predictions={getSuper(r)}/></div><div className="muted-note">Flags: {display(r.prediction_flags||r.flags)}</div></article>)}</div>:<EmptyState title="No ECG history available" message="No ECG records were returned for this patient."/ >}
    </section>
    <section className="panel"><div className="panel-heading"><div><h3>Clinical notes</h3><p>Notes returned by the patient-history endpoint</p></div><span className="count-chip"><FileText size={15}/>{notes.length} notes</span></div>{notes.length?<div className="notes-grid">{notes.map((n,i)=><article className="note-card" key={n.id||i}><div><span className="note-type">{display(n.note_type||n.type)}</span><small>{formatDate(n.note_date||n.date||n.created_at)}</small></div><p>{display(n.note_text||n.content||n.note||n.text)}</p></article>)}</div>:<EmptyState title="No clinical notes" message="The backend did not return clinical notes for this patient."/ >}</section>
  </div>
}
