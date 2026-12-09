import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, ArrowRight } from 'lucide-react'
import { getPatients,getPatientHistory } from '../api/patients'
import { usePatient } from '../context/PatientContext'
import { asArray,patientId,patientName,getNotes,formatDate,display } from '../utils/data'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function ClinicalNotes(){
 const {selectedPatient,setSelectedPatient}=usePatient();const [patients,setPatients]=useState([]);const [patient,setPatient]=useState(selectedPatient?patientId(selectedPatient):'');const [notes,setNotes]=useState([]);const [loading,setLoading]=useState(false);const [initial,setInitial]=useState(true);const [error,setError]=useState('');const navigate=useNavigate()
 useEffect(()=>{getPatients().then(raw=>setPatients(asArray(raw))).catch(e=>setError(e.userMessage||'Could not load patients.')).finally(()=>setInitial(false))},[])
 useEffect(()=>{if(!patient)return;setLoading(true);setError('');getPatientHistory(patient).then(data=>{setNotes(getNotes(data));const p=data?.patient||data?.patient_details||patients.find(x=>patientId(x)===patient);if(p)setSelectedPatient(p)}).catch(e=>setError(e.userMessage||'Unable to retrieve clinical notes.')).finally(()=>setLoading(false))},[patient])
 return <div className="page-stack"><section className="page-intro"><div><h2>Clinical notes</h2><p>Review clinical notes returned by the patient-history service.</p></div></section><section className="panel"><div className="notes-toolbar"><div><label className="field-label">Select patient</label>{initial?<LoadingSpinner/>:<select className="field-control" value={patient} onChange={e=>setPatient(e.target.value)}><option value="">Choose a patient</option>{patients.map((p,i)=><option key={patientId(p)||i} value={patientId(p)}>{patientName(p)} · {patientId(p)}</option>)}</select>}</div>{patient&&<button className="text-button" onClick={()=>navigate(`/patients/${encodeURIComponent(patient)}`)}>View patient history <ArrowRight size={15}/></button>}</div>{error&&<div className="alert error">{error}</div>}{loading?<LoadingSpinner label="Retrieving clinical notes…"/>:patient?(notes.length?<div className="notes-grid">{notes.map((n,i)=><article className="note-card" key={n.id||i}><div><span className="note-type">{display(n.note_type||n.type)}</span><small>{formatDate(n.note_date||n.date||n.created_at)}</small></div><p>{display(n.note_text||n.content||n.note||n.text)}</p></article>)}</div>:<EmptyState title="No clinical notes found" message="The history endpoint returned no clinical notes for this patient."/>):<EmptyState title="Choose a patient" message="Select a patient to retrieve their clinical notes."/>}</section></div>
}
