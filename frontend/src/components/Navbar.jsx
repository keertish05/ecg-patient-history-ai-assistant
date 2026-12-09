import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Wifi, WifiOff, UserRound } from 'lucide-react'
import api from '../api/axios'

const titles = {'/':'Overview','/patients':'Patients','/ecg-upload':'ECG Analysis','/patient-history':'Patient History','/clinical-notes':'Clinical Notes','/assistant':'AI Patient Assistant'}
export default function Navbar() {
  const location = useLocation()
  const [online,setOnline] = useState(null)
  useEffect(() => {
    let alive = true
    api.get('/health').then(() => alive && setOnline(true)).catch(() => alive && setOnline(false))
    const timer = setInterval(() => api.get('/health').then(() => alive && setOnline(true)).catch(() => alive && setOnline(false)), 30000)
    return () => { alive = false; clearInterval(timer) }
  }, [])
  const title = titles[location.pathname] || 'Clinical workspace'
  return <header className="topbar"><div><div className="eyebrow">CLINICAL WORKSPACE</div><h1>{title}</h1></div><div className="topbar-right"><div className={`connection ${online === true ? 'connected' : online === false ? 'disconnected' : ''}`}>{online ? <Wifi size={15}/> : <WifiOff size={15}/>}<span>{online === null ? 'Checking backend' : online ? 'Backend connected' : 'Backend unavailable'}</span></div><div className="avatar"><UserRound size={18}/></div></div></header>
}
