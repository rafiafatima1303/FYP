const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// ─── Helper: resolve the Doctor's *user* account ID so we can target their socket room ───
async function getDoctorUserId(doctorObjectId) {
  const doc = await Doctor.findById(doctorObjectId).select('userId');
  return doc?.userId?.toString() || null;
}

// @desc    Patient: Book a new appointment
// @route   POST /api/appointments
// @access  Private (Patient Only)
exports.createAppointment = async (req, res) => {
  try {
    const { doctor, date, time, reason, type } = req.body;
    const patientId = req.user._id;

    if (!doctor || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Missing mandatory parameters: doctor, date, or time.',
      });
    }

    const doctorExists = await Doctor.findById(doctor);
    if (!doctorExists) {
      return res.status(404).json({
        success: false,
        message: 'The requested healthcare practitioner profile was not found.',
      });
    }

    const newAppointment = new Appointment({
      patient: patientId,
      doctor,
      date,
      time,
      reason: reason || '',
      type: type || 'In-Person',
      status: 'pending',
    });

    let savedAppointment = await newAppointment.save();
    savedAppointment = await savedAppointment.populate([
      { path: 'doctor', select: 'name specialty hospital userId' },
      { path: 'patient', select: 'name phone' },
    ]);

    // ── SOCKET.IO: Notify the specific doctor in real-time ─────────────────
    // The doctor's private room is keyed by their User account ID (not Doctor profile ID)
    const doctorUserId = savedAppointment.doctor.userId?.toString();
    if (doctorUserId && req.io) {
      req.io.to(`doctor:${doctorUserId}`).emit('new_appointment', {
        type: 'NEW_APPOINTMENT',
        appointment: savedAppointment,
        message: `New appointment request from ${savedAppointment.patient.name}`,
        timestamp: new Date().toISOString(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Appointment scheduled successfully!',
      appointment: savedAppointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor: Get their appointment queue
// @route   GET /api/appointments/doctor
// @access  Private (Doctor Only)
exports.getDoctorAppointments = async (req, res) => {
  try {
    const authenticatedUserId = req.user._id;
    const doctorProfile = await Doctor.findOne({ userId: authenticatedUserId });

    if (!doctorProfile) {
      return res.status(404).json({
        success: false,
        message: 'Practitioner profile not found for this account.',
      });
    }

    const appointments = await Appointment.find({ doctor: doctorProfile._id })
      .populate('patient', 'name phone email')
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments: appointments || [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Patient: Get all their appointments
// @route   GET /api/appointments/my
// @access  Private (Patient Only)
exports.getPatientAppointments = async (req, res) => {
  try {
    const patientId = req.user._id;
    const appointments = await Appointment.find({ patient: patientId })
      .populate('doctor', 'name specialty hospital area location')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      appointments: appointments || [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Single appointment lookup
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name phone')
      .populate('doctor', 'name specialty hospital');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.status(200).json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor: Approve or Deny appointment  |  Patient: sees real-time update
// @route   PATCH /api/appointments/:id/status
// @access  Private
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, meetingLink } = req.body;

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const updateFields = {
      status,
      statusUpdatedBy: req.user._id,
      statusUpdatedAt: new Date(),
    };

    if (meetingLink && status === 'confirmed') {
      updateFields.meetingLink = meetingLink;
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      updateFields,
      { new: true, runValidators: true }
    )
      .populate('patient', 'name phone _id')
      .populate('doctor', 'name specialty hospital userId');

    if (!updatedAppointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // ── SOCKET.IO: Notify the patient of the status change ─────────────────
    const patientUserId = updatedAppointment.patient._id?.toString();
    if (patientUserId && req.io) {
      req.io.to(`patient:${patientUserId}`).emit('appointment_status_updated', {
        type: 'STATUS_UPDATE',
        appointment: updatedAppointment,
        message:
          status === 'confirmed'
            ? `Your appointment with ${updatedAppointment.doctor.name} has been confirmed! ✅`
            : `Your appointment with ${updatedAppointment.doctor.name} was cancelled.`,
        timestamp: new Date().toISOString(),
      });
    }

    // ── SOCKET.IO: Also echo back to the doctor's own dashboard ───────────
    const doctorUserId = updatedAppointment.doctor.userId?.toString();
    if (doctorUserId && req.io) {
      req.io.to(`doctor:${doctorUserId}`).emit('appointment_status_updated', {
        type: 'STATUS_UPDATE',
        appointment: updatedAppointment,
        timestamp: new Date().toISOString(),
      });
    }

    res.status(200).json({ success: true, appointment: updatedAppointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Patient: Self-cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Patient Only)
exports.patientCancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: id, patient: req.user._id },
      {
        status: 'cancelled',
        statusUpdatedBy: req.user._id,
        statusUpdatedAt: new Date(),
      },
      { new: true }
    )
      .populate('doctor', 'name specialty hospital userId')
      .populate('patient', 'name _id');

    if (!updatedAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found or access denied.',
      });
    }

    // ── SOCKET.IO: Notify doctor that patient cancelled ────────────────────
    const doctorUserId = updatedAppointment.doctor.userId?.toString();
    if (doctorUserId && req.io) {
      req.io.to(`doctor:${doctorUserId}`).emit('appointment_cancelled_by_patient', {
        type: 'PATIENT_CANCELLED',
        appointment: updatedAppointment,
        message: `${updatedAppointment.patient.name} cancelled their appointment.`,
        timestamp: new Date().toISOString(),
      });
    }

    res.status(200).json({ success: true, appointment: updatedAppointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin: Hard delete
// @route   DELETE /api/appointments/:id
// @access  Private
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};