import api from './axios'

export async function sendChatMessage({ patientId, sessionId, question }) {
  const payload = sessionId
    ? { session_id: sessionId, question }
    : { patient_id: patientId, question }
  return (await api.post('/chat', payload)).data
}
