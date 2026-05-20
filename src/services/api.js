import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api', 
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── REQUEST INTERCEPTOR ───────────────────────────────────────────────────
// Automatically attaches the bearer token from localStorage to secure endpoints
api.interceptors.request.use(
  (config) => {
    try {
      const savedUser = localStorage.getItem('medisync_user')
      if (savedUser) {
        const parsed = JSON.parse(savedUser)
        if (parsed?.token) {
          config.headers.Authorization = `Bearer ${parsed.token}`
        }
      }
    } catch (error) {
      console.error('API client interceptor failure:', error)
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── 1. AUTH SERVICES ────────────────────────────────────────────────────────
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  registerDoctor: (data) => api.post('/auth/register-doctor', data),
}

// ── 2. DOCTOR / MARKETPLACE SERVICES (CONSOLIDATED) ─────────────────────────
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get('/doctors/' + id),
  getRecommendations: (params) => api.get('/recommendations', { params }),
  updateProfile: (data) => api.put('/doctors/profile/update', data), 
}

// ── 3. APPOINTMENT SERVICES ────────────────────────────────────────────────
// Inside your frontend src/services/api.js file:

export const appointmentService = {
  // Dispatches patient data configurations payload onto backend ports
  book: (data) => api.post('/appointments', data),
  
  // Fetches appointment logs history for the logged-in patient account
  getMyAppointments: () => api.get('/appointments/my'),
  
  // Fetches consultation data queues explicitly targeting the logged-in doctor session
  getDoctorAppointments: () => api.get('/appointments/doctor'), // ◄ Secure Token Interceptor maps user attributes seamlessly!
  
  // Doctor approval state transitions modifiers containing optional video link injections
  approve: (id, data) => api.patch(`/appointments/${id}/status`, data),
  
  // Patient self-cancellation mutation endpoint trigger hook
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
}

export default api;