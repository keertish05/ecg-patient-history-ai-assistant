import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  timeout: 60000,
})

api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status
    const detail = error.response?.data?.detail || error.response?.data?.message
    let message = detail || error.message || 'Something went wrong.'
    if (!error.response) message = 'Cannot reach the backend. Check that FastAPI is running and the API URL is correct.'
    else if (status === 400) message = detail || 'The request was invalid. Check the selected patient and uploaded files.'
    else if (status === 404) message = detail || 'The requested patient or record was not found.'
    else if (status === 409) message = detail || 'This request conflicts with existing data.'
    else if (status === 429) message = 'The AI service is receiving too many requests. Wait a moment and try again.'
    else if (status >= 500) message = detail || 'The backend encountered an error. Please try again later.'
    error.userMessage = message
    return Promise.reject(error)
  }
)

export default api
