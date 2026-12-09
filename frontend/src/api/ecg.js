import api from './axios'

export async function uploadECG({ patientId, heaFile, datFile, recordingDate }) {
  const form = new FormData()
  form.append('patient_id', patientId)
  form.append('hea_file', heaFile)
  form.append('dat_file', datFile)
  if (recordingDate) form.append('recording_date', recordingDate)
  return (await api.post('/ecg/upload', form)).data
}
