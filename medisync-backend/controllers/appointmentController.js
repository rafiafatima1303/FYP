const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')

// ── Generate meeting link ────────────────────────
function generateMeetingLink() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let roomId = ''
  for (let i = 0; i < 8; i++) {
    roomId += chars[Math.floor(Math.random() * chars.length)]
  }
  return 'https://meet.medisync.com/room-' + roomId
}

// ── Book appointment ─────────────────────────────
// @route POST /api/appointments
// @access Private (patient)
const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId, date, time, type,
      notes, appointmentType, onlineSlot,
    } = req.body

    if (!doctorId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide doctorId, date and time',
      })
    }

    const doctor = await Doctor.findById(doctorId)
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      })
    }

    // Check slot conflict
    const existing = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      approvalStatus: { $in: ['pending', 'approved'] },
    })

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked',
      })
    }

    const isOnline = appointmentType === 'online'

    const appointment = await Appointment.create({
      user: req.user._id,
      doctor: doctorId,
      date,
      time,
      type: type || 'Consultation',
      notes: notes || '',
      fee: doctor.fee,
      appointmentType: isOnline ? 'online' : 'in-person',
      onlineSlot: isOnline ? (onlineSlot || time) : '',
      approvalStatus: 'pending',
      meetingStatus: isOnline ? 'pending' : 'completed',
      status: 'upcoming',
    })

    await appointment.populate('doctor', 'name specialty hospital area')
    await appointment.populate('user', 'name email phone')

    res.status(201).json({
      success: true,
      message: isOnline
        ? 'Online consultation request sent! Waiting for doctor approval.'
        : 'Appointment request sent! Waiting for doctor approval.',
      appointment,
    })

  } catch (error) {
    console.log('bookAppointment error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get patient appointments ─────────────────────
// @route GET /api/appointments/my
// @access Private (patient)
const getMyAppointments = async (req, res) => {
  try {
    const { status, appointmentType, approvalStatus } = req.query

    let filter = { user: req.user._id }

    if (status && status !== 'all') filter.status = status
    if (appointmentType) filter.appointmentType = appointmentType
    if (approvalStatus) filter.approvalStatus = approvalStatus

    const appointments = await Appointment.find(filter)
      .populate('doctor', 'name specialty hospital area fee rating phone')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get doctor appointments ──────────────────────
// @route GET /api/appointments/doctor
// @access Private (doctor)
const getDoctorAppointments = async (req, res) => {
  try {
    const { approvalStatus } = req.query

    // Find appointments for doctors linked to this user
    const Doctor = require('../models/Doctor')
    const doctor = await Doctor.findOne({ userId: req.user._id })

    let filter = {}

    if (doctor) {
      filter.doctor = doctor._id
    } else {
      // Fallback: get all appointments if no doctor profile linked
      filter = {}
    }

    if (approvalStatus && approvalStatus !== 'all') {
      filter.approvalStatus = approvalStatus
    }

    const appointments = await Appointment.find(filter)
      .populate('user', 'name email phone')
      .populate('doctor', 'name specialty')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Approve appointment ──────────────────────────
// @route PUT /api/appointments/:id/approve
// @access Private
const approveAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    appointment.approvalStatus = 'approved'
    appointment.approvedAt = new Date()
    appointment.status = 'upcoming'
    appointment.doctorResponse = req.body.message || 'Your appointment has been approved.'

    // Generate meeting link for online appointments
    if (appointment.appointmentType === 'online') {
      appointment.meetingLink = generateMeetingLink()
      appointment.meetingStatus = 'approved'
    }

    await appointment.save()
    await appointment.populate('user', 'name email')
    await appointment.populate('doctor', 'name specialty')

    res.json({
      success: true,
      message: appointment.appointmentType === 'online'
        ? 'Appointment approved! Meeting link generated.'
        : 'Appointment approved successfully!',
      appointment,
      meetingLink: appointment.meetingLink || null,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Reject appointment ───────────────────────────
// @route PUT /api/appointments/:id/reject
// @access Private
const rejectAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    appointment.approvalStatus = 'rejected'
    appointment.status = 'cancelled'
    appointment.meetingStatus = 'rejected'
    appointment.doctorResponse = req.body.message || 'Sorry, I am not available at this time.'

    await appointment.save()

    res.json({
      success: true,
      message: 'Appointment rejected.',
      appointment,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Reschedule appointment ───────────────────────
// @route PUT /api/appointments/:id/reschedule
// @access Private
const rescheduleAppointment = async (req, res) => {
  try {
    const { suggestedSlot, message } = req.body

    if (!suggestedSlot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a suggested slot',
      })
    }

    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    appointment.approvalStatus = 'rescheduled'
    appointment.suggestedSlot = suggestedSlot
    appointment.doctorResponse = message || 'Doctor has suggested a new time slot.'

    await appointment.save()

    res.json({
      success: true,
      message: 'Reschedule suggestion sent to patient.',
      appointment,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Cancel appointment ───────────────────────────
// @route PUT /api/appointments/:id/cancel
// @access Private (patient)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    if (appointment.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to cancel this appointment',
      })
    }

    appointment.status = 'cancelled'
    appointment.approvalStatus = 'rejected'
    await appointment.save()

    res.json({
      success: true,
      message: 'Appointment cancelled',
      appointment,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get patient meetings (approved online) ───────
// @route GET /api/appointments/meetings
// @access Private
const getMyMeetings = async (req, res) => {
  try {
    const meetings = await Appointment.find({
      user: req.user._id,
      appointmentType: 'online',
      approvalStatus: 'approved',
    })
      .populate('doctor', 'name specialty hospital')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      count: meetings.length,
      meetings,
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get single appointment ───────────────────────
// @route GET /api/appointments/:id
// @access Private
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'name specialty hospital area fee')
      .populate('user', 'name email phone')

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    res.json({ success: true, appointment })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  approveAppointment,
  rejectAppointment,
  rescheduleAppointment,
  cancelAppointment,
  getMyMeetings,
  getAppointmentById,
}