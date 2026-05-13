
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// ── Generate dummy meeting link ──────────────────
const generateMeetingLink = () => {
  const roomId = Math.random().toString(36).substring(2, 10).toUpperCase()
  return `https://meet.medisync.com/room-${roomId}`
}

// @desc    Book appointment (in-person or online)
// @route   POST /api/appointments
// @access  Private
const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      date,
      time,
      type,
      notes,
      appointmentType,
      onlineSlot,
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

    // Check slot already booked
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      status: 'upcoming',
    })

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked',
      })
    }

    // For online: set pending approval
    // For in-person: auto approve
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
      approvalStatus: isOnline ? 'pending' : 'approved',
      meetingStatus: isOnline ? 'pending' : 'completed',
      meetingLink: '',
    })

    await appointment.populate('doctor', 'name specialty hospital area')
    await appointment.populate('user', 'name email')

    res.status(201).json({
      success: true,
      message: isOnline
        ? 'Online consultation request sent! Waiting for doctor approval.'
        : 'In-person appointment booked successfully!',
      appointment,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Get my appointments
// @route   GET /api/appointments/my
// @access  Private
const getMyAppointments = async (req, res) => {
  try {
    const { status, appointmentType } = req.query

    let filter = { user: req.user._id }

    if (status && status !== 'all') filter.status = status
    if (appointmentType) filter.appointmentType = appointmentType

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

// @desc    Get patient's approved online meetings
// @route   GET /api/appointments/meetings
// @access  Private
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

// @desc    Get online requests for doctor
// @route   GET /api/appointments/online-requests
// @access  Private (Doctor)
const getOnlineRequests = async (req, res) => {
  try {
    // Get all pending online requests for doctors
    // In real app this would filter by doctor user account
    const requests = await Appointment.find({
      appointmentType: 'online',
      approvalStatus: 'pending',
    })
      .populate('user', 'name email phone')
      .populate('doctor', 'name specialty')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      count: requests.length,
      requests,
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Approve online appointment
// @route   PUT /api/appointments/:id/approve
// @access  Private
const approveAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      })
    }

    if (appointment.appointmentType !== 'online') {
      return res.status(400).json({
        success: false,
        message: 'Only online appointments can be approved',
      })
    }

    // Generate meeting link automatically
    const meetingLink = generateMeetingLink()

    appointment.approvalStatus = 'approved'
    appointment.meetingStatus = 'approved'
    appointment.meetingLink = meetingLink
    appointment.status = 'upcoming'

    await appointment.save()
    await appointment.populate('user', 'name email')
    await appointment.populate('doctor', 'name specialty')

    res.json({
      success: true,
      message: 'Appointment approved! Meeting link generated.',
      appointment,
      meetingLink,
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Reject online appointment
// @route   PUT /api/appointments/:id/reject
// @access  Private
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
    appointment.meetingStatus = 'rejected'
    appointment.status = 'cancelled'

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

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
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
        message: 'Not authorized',
      })
    }

    if (appointment.status !== 'upcoming') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a ${appointment.status} appointment`,
      })
    }

    appointment.status = 'cancelled'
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

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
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
  getMyMeetings,
  getOnlineRequests,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
  getAppointmentById,
}