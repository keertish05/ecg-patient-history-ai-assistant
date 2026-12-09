import { getPredictionLabel, getProbability, normalizePredictions, probabilityPercent } from '../utils/data'
export default function ECGPredictionCard({ title, predictions }) {
  const items = normalizePredictions(predictions)
  return <section className="panel"><div className="panel-heading"><div><h3>{title}</h3><p>AI model output returned by the backend</p></div></div>
    {items.length ? <div className="prediction-list">{items.map((item,i) => {
      const p = getProbability(item); const numeric = typeof p === 'number' ? (p <= 1 ? p*100 : p) : null
      return <div className="prediction-row" key={`${getPredictionLabel(item)}-${i}`}><div className="prediction-meta"><span>{getPredictionLabel(item)}</span><strong>{probabilityPercent(p) || 'Probability not available'}</strong></div>{numeric !== null && <div className="bar-track"><div className="bar-fill" style={{width:`${Math.max(0,Math.min(100,numeric))}%`}}/></div>}</div>
    })}</div> : <div className="muted-note">No prediction details were returned for this record.</div>}
  </section>
}
