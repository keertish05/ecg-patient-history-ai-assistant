import api from './axios'

export const getPatients = async () => (await api.get('/patients')).data
export const getPatientHistory = async patientId =>
  (await api.get(`/patients/${encodeURIComponent(patientId)}/history`)).data
