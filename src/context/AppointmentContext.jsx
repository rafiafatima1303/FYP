import React, { createContext, useContext, useState, useCallback } from 'react'
// The curly braces are mandatory to match the 'export const appointmentService' named style
import { appointmentService } from '../services/api'

const AppointmentContext = createContext(null)

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await appointmentService.getMyAppointments()
      setAppointments(res.data.appointments || [])
    } catch (err) {
      console.error('Failed to fetch appointments:', err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const bookAppointment = useCallback(async (appointmentData) => {
    setLoading(true)
    try {
      const res = await appointmentService.book(appointmentData)
      const newAppointment = res.data.appointment
      setAppointments((prev) => [newAppointment, ...prev])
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
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt._id === appointmentId || apt.id === appointmentId) {
            return { ...apt, status: 'cancelled' }
          }
          return apt
        })
      )
    } catch (err) {
      console.error('Cancel failed:', err.message)
    }
  }, [])

  return (
    <AppointmentContext.Provider value={{
      appointments,
      loading,
      fetchAppointments,
      bookAppointment,
      cancelAppointment,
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