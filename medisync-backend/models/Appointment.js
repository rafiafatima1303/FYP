const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,   // e.g., "10:30 AM"
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['In-Person', 'Online', 'Consultation'],
      default: 'In-Person',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    statusUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    statusUpdatedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Compound indexing to accelerate dashboard query performance
appointmentSchema.index({ doctor: 1, date: -1 });
appointmentSchema.index({ patient: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);