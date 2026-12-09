// Defensive readers for common FastAPI response envelopes. No patient data is fabricated.
export const asArray = value => {
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.patients)) return value.patients
  if (Array.isArray(value?.records)) return value.records
  if (Array.isArray(value?.history)) return value.history
  if (Array.isArray(value?.ecg_records)) return value.ecg_records
  if (Array.isArray(value?.data)) return value.data
  return []
}
export const first = (...values) => values.find(v => v !== undefined && v !== null && v !== '')
export const patientId = p => first(p?.patient_id, p?.id, p?.patientId, 'Not available')
export const patientName = p => first(p?.name, p?.patient_name, p?.full_name, 'Not available')
export const display = value => value === undefined || value === null || value === '' ? 'Not available' : String(value)
export const getRecords = data => asArray(first(data?.ecg_records, data?.records, data?.history, data?.ecgs, data?.data, []))
export const getNotes = data => asArray(first(data?.clinical_notes, data?.notes, data?.clinicalNotes, []))
export const getDate = record => first(record?.recording_date, record?.date, record?.created_at, record?.timestamp)
export const getSuper = record => first(record?.superclass_predictions, record?.superclass_prediction, record?.superclass, [])
export const getSub = record => first(record?.subclass_predictions, record?.subclass_prediction, record?.subclass, [])
export const getPredictionLabel = item => typeof item === 'string' ? item : first(item?.label, item?.class, item?.name, item?.prediction, 'Not available')
export const getProbability = item => typeof item === 'object' && item !== null ? first(item?.probability, item?.prob, item?.score, item?.confidence) : undefined
export const normalizePredictions = value => {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') return Object.entries(value).map(([label, probability]) =>
    typeof probability === 'object' ? { label, ...probability } : { label, probability }
  )
  if (typeof value === 'string') return [{ label: value }]
  return []
}
export const formatDate = value => {
  if (!value) return 'Not available'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
}
export const probabilityPercent = value => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return `${(value <= 1 ? value * 100 : value).toFixed(1)}%`
}
