import axios from 'axios'

// ── Base axios instance ──────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Attach token to every request ───────────────
api.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem('medisync_user') || '{}')
      if (user && user.token) {
        config.headers.Authorization = 'Bearer ' + user.token
      }
    } catch (e) {
      // ignore
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Handle 401 unauthorized ──────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('medisync_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth Services ────────────────────────────────
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  registerDoctor: (data) => api.post('/auth/register-doctor', data),
}

// ── Doctor Services ──────────────────────────────
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get('/doctors/' + id),
}

// ── Appointment Services ─────────────────────────
export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyAppointments: (params) => api.get('/appointments/my', { params }),
  getDoctorAppointments: (params) => api.get('/appointments/doctor', { params }),
  cancel: (id) => api.put('/appointments/' + id + '/cancel'),
  approve: (id, data) => api.put('/appointments/' + id + '/approve', data || {}),
  reject: (id, data) => api.put('/appointments/' + id + '/reject', data || {}),
  reschedule: (id, data) => api.put('/appointments/' + id + '/reschedule', data),
  getMeetings: () => api.get('/appointments/meetings'),
}

// ── Recommendation Services ──────────────────────
export const recommendationService = {
  get: (params) => api.get('/recommendations', { params }),
}

export default api