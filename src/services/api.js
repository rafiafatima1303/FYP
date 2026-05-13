import axios from 'axios'

// Base axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach token to every request automatically
api.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem('medisync_user') || '{}')
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`
      }
    } catch {
      // ignore
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('medisync_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth Services ──
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
}

// ── Doctor Services ──
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
}

// ── Appointment Services ──
export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyAppointments: (params) => api.get('/appointments/my', { params }),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
}

// ── Recommendation Services ──
export const recommendationService = {
  get: (params) => api.get('/recommendations', { params }),
}
export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyAppointments: (params) => api.get('/appointments/my', { params }),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
  approve: (id) => api.put(`/appointments/${id}/approve`),
  reject: (id) => api.put(`/appointments/${id}/reject`),
  getMeetings: () => api.get('/appointments/meetings'),
}
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  registerDoctor: (data) => api.post('/auth/register-doctor', data),
}

export default api
