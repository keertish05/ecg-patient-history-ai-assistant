import { NavLink } from 'react-router-dom'
import { Activity, LayoutDashboard, Users, UploadCloud, History, MessageCircle, HeartPulse, FileText } from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/ecg-upload', label: 'ECG Analysis', icon: UploadCloud },
  { to: '/patient-history', label: 'Patient History', icon: History },
  { to: '/clinical-notes', label: 'Clinical Notes', icon: FileText },
  { to: '/assistant', label: 'AI Assistant', icon: MessageCircle },
]
export default function Sidebar() {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><HeartPulse size={21}/></div><div><strong>CardioLens</strong><span>Clinical workspace</span></div></div>
    <div className="nav-label">WORKSPACE</div>
    <nav>{links.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom"><div className="secure-mark"><Activity size={16}/><span>Patient data stays in your backend</span></div><small>ECG Patient AI Assistant</small></div>
  </aside>
}
