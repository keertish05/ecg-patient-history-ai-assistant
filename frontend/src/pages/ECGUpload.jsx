import { useEffect, useState } from 'react'
import { FileUp, UploadCloud, CheckCircle2, AlertCircle, X, Activity } from 'lucide-react'
import { getPatients } from '../api/patients'
import { uploadECG } from '../api/ecg'
import { asArray, patientId, patientName, display, first, getSuper, getSub } from '../utils/data'
import { usePatient } from '../context/PatientContext'
import ECGPredictionCard from '../components/ECGPredictionCard'
import LoadingSpinner from '../components/LoadingSpinner'

function FilePicker({label,accept,file,onChange}) { return <label className={`file-picker ${file?'has-file':''}`}><input type="file" accept={accept} onChange={e=>onChange(e.target.files?.[0]||null)}/><span className="file-icon"><FileUp size={20}/></span><span><b>{file?file.name:label}</b><small>{file?`${(file.size/1024).toFixed(1)} KB`:'Click to browse files'}</small></span>{file&&<X size={16} onClick={e=>{e.preventDefault();onChange(null)}}/>}</label> }
export default function ECGUpload() {
  const {selectedPatient,setSelectedPatient}=usePatient()
  const [patients,setPatients]=useState([]);const [patient,setPatient]=useState(selectedPatient?patientId(selectedPatient):'');const [hea,setHea]=useState(null);const [dat,setDat]=useState(null);const [date,setDate]=useState('');const [loading,setLoading]=useState(false);const [fetching,setFetching]=useState(true);const [error,setError]=useState('');const [result,setResult]=useState(null)
  useEffect(()=>{getPatients().then(raw=>setPatients(asArray(raw))).catch(e=>setError(e.userMessage||'Could not load patient list.')).finally(()=>setFetching(false))},[])
  const submit=async e=>{e.preventDefault();setError('');setResult(null)
    if(!patient||!hea||!dat){setError('Select a patient and provide both matching .hea and .dat files.');return}
    if(!hea.name.toLowerCase().endsWith('.hea')||!dat.name.toLowerCase().endsWith('.dat')){setError('Choose a .hea header file and its matching .dat data file.');return}
    setLoading(true);try{const data=await uploadECG({patientId:patient,heaFile:hea,datFile:dat,recordingDate:date});setResult(data);const p=patients.find(x=>patientId(x)===patient);if(p)setSelectedPatient(p)}catch(e){setError(e.userMessage||'ECG upload failed.')}finally{setLoading(false)}
  }
  const predictions = result?.predictions || result?.prediction || result?.result || result
  return <div className="page-stack"><section className="page-intro"><div><h2>ECG upload & analysis</h2><p>Submit a paired waveform recording to the existing ECG classification service.</p></div><span className="count-chip"><Activity size={15}/> 12-lead ECG</span></section>
    <div className="upload-layout"><form className="panel upload-form" onSubmit={submit}><div className="panel-heading"><div><h3>Recording details</h3><p>All required fields must be completed before analysis.</p></div></div>
      <label className="field-label">Patient <span className="required">*</span></label>{fetching?<LoadingSpinner label="Loading patients…"/>:<select className="field-control" value={patient} onChange={e=>setPatient(e.target.value)} required><option value="">Select a patient</option>{patients.map((p,i)=><option key={patientId(p)||i} value={patientId(p)}>{patientName(p)} · {patientId(p)}</option>)}</select>}
      <label className="field-label">Recording date <span className="optional">(optional)</span></label><input className="field-control" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
      <div className="field-label">ECG files <span className="required">*</span></div><div className="file-grid"><FilePicker label="Choose .hea header file" accept=".hea" file={hea} onChange={setHea}/><FilePicker label="Choose .dat data file" accept=".dat" file={dat} onChange={setDat}/></div>
      <div className="info-banner"><AlertCircle size={17}/><span>Upload the matching header and signal files from the same ECG recording. The browser sends them as multipart/form-data.</span></div>
      {error&&<div className="alert error">{error}</div>}
      <button className="btn btn-primary btn-submit" type="submit" disabled={loading||fetching}>{loading?<><span className="spinner light"/> Analyzing recording…</>:<><UploadCloud size={17}/> Upload and analyze</>}</button>
    </form><aside className="panel upload-aside"><div className="aside-icon"><Activity size={22}/></div><h3>Before you upload</h3><ul><li>Choose the patient associated with this recording.</li><li>Provide both matching WFDB files: .hea and .dat.</li><li>Recording date is optional.</li><li>Wait for the backend model to return its result.</li></ul><div className="safety-note"><b>Clinical interpretation</b><p>Displayed results are AI model predictions and are not confirmed medical diagnoses.</p></div></aside></div>
    {result&&<section className="panel result-panel"><div className="result-success"><CheckCircle2 size={20}/><div><b>ECG submitted successfully</b><span>The backend returned an analysis response.</span></div></div><div className="result-meta"><div><span>Patient ID</span><b>{display(first(result.patient_id,patient))}</b></div><div><span>ECG ID</span><b>{display(first(result.ecg_id,result.record_id,result.id))}</b></div><div><span>Recording date</span><b>{display(first(result.recording_date,date))}</b></div><div><span>Model input shape</span><b>{display(result.input_shape||result.model_input_shape)}</b></div></div><div className="prediction-grid"><ECGPredictionCard title="Superclass predictions" predictions={first(result.superclass_predictions, getSuper(predictions))}/><ECGPredictionCard title="Subclass predictions" predictions={first(result.subclass_predictions, getSub(predictions))}/></div><div className="muted-note">AI model predictions only — not a confirmed diagnosis.</div></section>}
  </div>
}
