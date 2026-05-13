const mongoose = require('mongoose')
const dotenv = require('dotenv')
const Doctor = require('../models/Doctor')
const doctors = require('./doctors_faisalabad.json')

dotenv.config()

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB Connected...')

    await Doctor.deleteMany()
    console.log('Old doctors deleted...')

    const mapped = doctors.map(d => ({
      name: d.doctorName,
      specialty: d.specialty,
      location: d.location,
      area: d.area,
      hospital: d.hospitalName,
      experience: d.experience,
      rating: d.rating,
      fee: d.consultationFee,
      availableToday: d.availableDays.includes(
        ['Sunday','Monday','Tuesday','Wednesday',
         'Thursday','Friday','Saturday'][new Date().getDay()]
      ),
      slots: d.availableSlots.map(t => ({
        time: t,
        available: true,
      })),
      tags: [d.specialty, d.area],
      about: d.about,
      qualification: 'MBBS, FCPS',
      phone: '',
      languages: ['Urdu', 'English', 'Punjabi'],
      onlineAvailable: d.onlineAvailable,
      onlineSlots: d.onlineSlots,
      appointmentTypes: d.appointmentTypes,
      reviewCount: Math.floor(Math.random() * 400) + 50,
      gender: d.profileImage.includes('/women/') ? 'female' : 'male',
    }))

    await Doctor.insertMany(mapped)
    console.log(`✅ ${mapped.length} Faisalabad doctors seeded successfully!`)
    process.exit()

  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

seedDoctors()