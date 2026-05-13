import React, { createContext, useContext, useState, useCallback } from 'react'
import { appointmentService } from '../services/api'
import toast from 'react-hot-toast'
// In bookAppointment after success:
toast.success('Appointment booked successfully! 🏥')

// On error:
toast.error('Booking failed. Please try again.')

// In cancelAppointment:
toast.success('Appointment cancelled.')

const AppointmentContext = createContext(null)

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  // Fetch appointments from backend
  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await appointmentService.getMyAppointments()
      setAppointments(res.data.appointments || [])
    } catch (err) {
      console.error('Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }, [])

  const bookAppointment = useCallback(async (appointmentData) => {
    setLoading(true)
    try {
      const res = await appointmentService.book(appointmentData)
      const newAppointment = res.data.appointment
      setAppointments(prev => [newAppointment, ...prev])
      return { success: true, appointment: newAppointment }
    } catch (err) {
      const message = err.response?.data?.message || 'Booking failed'
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  const cancelAppointment = useCallback(async (appointmentId) => {
    try {
      await appointmentService.cancel(appointmentId)
      setAppointments(prev =>
        prev.map(apt =>
          apt._id === appointmentId ? { ...apt, status: 'cancelled' } : apt
        )
      )
    } catch (err) {
      console.error('Cancel failed')
    }
  }, [])

  return (
    <AppointmentContext.Provider value={{
      appointments, loading,
      fetchAppointments, bookAppointment, cancelAppointment
    }}>
      {children}
    </AppointmentContext.Provider>
  )
}

export function useAppointments() {
  const ctx = useContext(AppointmentContext)
  if (!ctx) throw new Error('useAppointments must be inside AppointmentProvider')
  return ctx
}
