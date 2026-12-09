import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import PatientDetails from './pages/PatientDetails'
import ECGUpload from './pages/ECGUpload'
import AIChat from './pages/AIChat'
import ClinicalNotes from './pages/ClinicalNotes'
export default function App() {
  return <div className="app-shell"><Sidebar/><main className="main-area"><Navbar/><div className="page-content"><Routes>
    <Route path="/" element={<Dashboard/>}/><Route path="/patients" element={<Patients/>}/>
    <Route path="/patients/:patientId" element={<PatientDetails/>}/><Route path="/patient-history" element={<PatientDetails/>}/>
    <Route path="/ecg-upload" element={<ECGUpload/>}/><Route path="/assistant" element={<AIChat/>}/>
    <Route path="/clinical-notes" element={<ClinicalNotes/>}/><Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></div></main></div>
}
