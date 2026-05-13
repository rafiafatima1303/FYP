const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  getMyMeetings,
  getOnlineRequests,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
  getAppointmentById,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

// Patient routes
router.post('/', protect, bookAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/meetings', protect, getMyMeetings);
router.put('/:id/cancel', protect, cancelAppointment);

// Doctor routes
router.get('/online-requests', protect, getOnlineRequests);
router.put('/:id/approve', protect, approveAppointment);
router.put('/:id/reject', protect, rejectAppointment);

// Single appointment
router.get('/:id', protect, getAppointmentById);

module.exports = router;