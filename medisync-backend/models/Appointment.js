const mongoose = require('mongoose')

const appointmentSchema = new mongoose.Schema(
  {
    // ── Core fields ──────────────────────────────
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['Consultation', 'Follow-up', 'Emergency', 'Checkup'],
      default: 'Consultation',
    },
    notes: {
      type: String,
      default: '',
    },
    fee: {
      type: Number,
      required: true,
    },

    // ── Appointment type ─────────────────────────
    // Whether patient wants to visit clinic or do video call
    appointmentType: {
      type: String,
      enum: ['in-person', 'online'],
      default: 'in-person',
    },

    // ── Approval workflow ────────────────────────
    // Main status visible to patient
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },

    // Doctor approval status
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'rescheduled'],
      default: 'pending',
    },

    // Doctor's message to patient (reason for rejection etc)
    doctorResponse: {
      type: String,
      default: '',
    },

    // Doctor suggested alternative slot
    suggestedSlot: {
      type: String,
      default: '',
    },

    // When doctor approved
    approvedAt: {
      type: Date,
      default: null,
    },

    // ── Online consultation ──────────────────────
    onlineSlot: {
      type: String,
      default: '',
    },

    // Auto-generated meeting link for online appointments
    meetingLink: {
      type: String,
      default: '',
    },

    // Online meeting approval status
    meetingStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Appointment', appointmentSchema)