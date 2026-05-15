const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  phone: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient',
  },
  doctorProfile: {
    specialty: { type: String, default: '' },
    hospitalName: { type: String, default: '' },
    area: { type: String, default: '' },
    consultationFee: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    qualification: { type: String, default: '' },
    availableDays: [String],
    availableSlots: [String],
    onlineAvailable: { type: Boolean, default: false },
    onlineSlots: [String],
    about: { type: String, default: '' },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
  },
}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)