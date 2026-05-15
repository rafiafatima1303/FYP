const express = require('express')
const router = express.Router()
const {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  approveAppointment,
  rejectAppointment,
  rescheduleAppointment,
  cancelAppointment,
  getMyMeetings,
  getAppointmentById,
} = require('../controllers/appointmentController')
const { protect } = require('../middleware/authMiddleware')

// Patient routes
router.post('/', protect, bookAppointment)
router.get('/my', protect, getMyAppointments)
router.get('/meetings', protect, getMyMeetings)
router.put('/:id/cancel', protect, cancelAppointment)

// Doctor routes
router.get('/doctor', protect, getDoctorAppointments)
router.put('/:id/approve', protect, approveAppointment)
router.put('/:id/reject', protect, rejectAppointment)
router.put('/:id/reschedule', protect, rescheduleAppointment)

// Single appointment
router.get('/:id', protect, getAppointmentById)

module.exports = router