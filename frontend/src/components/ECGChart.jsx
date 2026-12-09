import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { normalizePredictions, getPredictionLabel, getProbability } from '../utils/data'
export default function ECGChart({ predictions }) {
  const data = normalizePredictions(predictions).map(item => {
    const p = getProbability(item)
    return { name: getPredictionLabel(item), probability: typeof p === 'number' ? (p <= 1 ? p*100 : p) : 0, available: typeof p === 'number' }
  }).filter(item => item.available)
  if (!data.length) return <div className="muted-note">No numeric prediction probabilities are available to chart.</div>
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><BarChart data={data} margin={{top:8,right:8,left:-18,bottom:8}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eef4"/><XAxis dataKey="name" tick={{fontSize:11,fill:'#64748b'}}/><YAxis domain={[0,100]} tick={{fontSize:11,fill:'#64748b'}} unit="%"/><Tooltip formatter={v=>[`${Number(v).toFixed(1)}%`,'Probability']}/><Bar dataKey="probability" fill="#168c91" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div>
}
