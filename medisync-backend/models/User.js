const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, default: '' },

  // ── Role field ──────────────────────────────
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient',
  },

  // ── Doctor profile (only if role = doctor) ──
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

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
  }
  next()
})

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

module.exports = mongoose.model('User', userSchema)