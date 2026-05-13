const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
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

    // ── NEW FIELDS ──────────────────────────────

    // In-Person or Online
    appointmentType: {
      type: String,
      enum: ['in-person', 'online'],
      default: 'in-person',
    },

    // For online appointments
    onlineSlot: {
      type: String,
      default: '',
    },

    // Auto-generated meeting link
    meetingLink: {
      type: String,
      default: '',
    },

    // pending → approved → rejected
    meetingStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },

    // Doctor approval for online requests
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },

    // ── EXISTING FIELDS ─────────────────────────
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    notes: {
      type: String,
      default: '',
    },
    fee: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);