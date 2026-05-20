const express = require('express');
const router = express.Router();
const { protect, doctorOnly, patientOnly } = require('../middleware/authMiddleware');

const {
  createAppointment,
  getDoctorAppointments,
  getPatientAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  patientCancelAppointment,
  deleteAppointment,
} = require('../controllers/appointmentController');

// ── Static routes FIRST (before any /:id wildcards) ───────────────────────
router.post('/',        protect, patientOnly, createAppointment);
router.get('/my',       protect, patientOnly, getPatientAppointments);
router.get('/doctor',   protect, doctorOnly,  getDoctorAppointments);

// ── Wildcard param routes LAST ─────────────────────────────────────────────
router.get('/:id',             protect, getAppointmentById);
router.patch('/:id/status',    protect, updateAppointmentStatus);
router.put('/:id/cancel',      protect, patientOnly, patientCancelAppointment); // ✅ fixed
router.delete('/:id',          protect, deleteAppointment);

module.exports = router;