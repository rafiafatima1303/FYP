import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppointmentProvider } from './context/AppointmentContext'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DoctorsPage from './pages/DoctorsPage'
import DoctorDetailPage from './pages/DoctorDetailPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import DashboardPage from './pages/DashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/ProtectedRoute'
import DoctorLoginPage from './pages/DoctorLoginPage'
import DoctorRegisterPage from './pages/DoctorRegisterPage'

// Using your newest, clean dynamic dashboard component
import DoctorDashboardPages from './pages/DoctorDashboardnewPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppointmentProvider>
          <Routes>
            
            {/* ─── 1. PUBLIC USER ROUTES (MAIN LAYOUT) ─── */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/doctors" element={<DoctorsPage />} />
              <Route path="/doctors/:id" element={<DoctorDetailPage />} />
            </Route>

            {/* ─── 2. PUBLIC GUEST AUTH ROUTES (AUTH LAYOUT) ─── */}
            <Route element={<AuthLayout />}>
              {/* Patient Authentication entries */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Doctor Authentication entries (Moved safely outside the Protected wrapper) */}
              <Route path="/doctor/login" element={<DoctorLoginPage />} />
              <Route path="/doctor/register" element={<DoctorRegisterPage />} />
            </Route>

            {/* ─── 3. PROTECTED PATIENT SPACES (role: 'patient') ─── */}
            <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
              <Route element={<MainLayout />}>
                <Route path="/book/:doctorId" element={<BookAppointmentPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
              </Route>
            </Route>

            {/* ─── 4. PROTECTED PRACTITIONER SPACES (role: 'doctor') ─── */}
            <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
              <Route element={<MainLayout />}>
                <Route path="/doctor/dashboard" element={<DoctorDashboardPages />} />
              </Route>
            </Route>

            {/* Wildcard Fallback 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
            
          </Routes>
        </AppointmentProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}