import React, { createContext, useContext, useState, useCallback } from 'react'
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
      setAppointments(function(prev) {
        return [newAppointment, ...prev]
      })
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
      setAppointments(function(prev) {
        return prev.map(function(apt) {
          if (apt._id === appointmentId || apt.id === appointmentId) {
            return { ...apt, status: 'cancelled' }
          }
          return apt
        })
      })
    } catch (err) {
      console.error('Cancel failed')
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