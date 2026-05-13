const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      required: true,
    },
    hospital: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: 'Faisalabad',
    },
    area: {
      type: String, // e.g. "Peoples Colony", "Satiana Road"
      required: true,
    },
    phone: {
      type: String,
      default: '',
    },
    fee: {
      type: Number,
      required: true,
    },
    rating: {
      type: Number,
      default: 4.0,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    availableToday: {
      type: Boolean,
      default: true,
    },
    slots: [
      {
        time: String,
        available: Boolean,
      },
    ],
    tags: [String],
    about: {
      type: String,
      default: '',
    },
    gender: {
      type: String,
      enum: ['male', 'female'],
      default: 'male',
    },
    image: {
      type: String,
      default: '',
    },
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Doctor', doctorSchema);