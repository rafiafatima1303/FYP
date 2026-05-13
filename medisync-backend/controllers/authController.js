const User = require('../models/User')
const Doctor = require('../models/Doctor')
const bcrypt = require('bcryptjs')
const generateToken = require('../utils/generateToken')

// @desc    Register patient
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password',
      })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      role: role || 'patient',
    })

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    })

  } catch (error) {
    console.log('Register error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Register doctor
// @route   POST /api/auth/register-doctor
const registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password, phone,
      specialty, hospitalName, area,
      consultationFee, experience, qualification,
      availableDays, availableSlots,
      onlineAvailable, onlineSlots, about,
    } = req.body

    if (!name || !email || !password || !specialty || !hospitalName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Create user with doctor role
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      role: 'doctor',
      doctorProfile: {
        specialty,
        hospitalName,
        area,
        consultationFee: Number(consultationFee) || 0,
        experience: Number(experience) || 0,
        qualification: qualification || 'MBBS',
        availableDays: availableDays || [],
        availableSlots: availableSlots || [],
        onlineAvailable: onlineAvailable || false,
        onlineSlots: onlineSlots || [],
        about: about || '',
        isVerified: false,
      },
    })

    // Also create Doctor record for listings
    await Doctor.create({
      name,
      specialty,
      location: 'Faisalabad',
      area,
      hospital: hospitalName,
      experience: Number(experience) || 0,
      rating: 4.0,
      reviewCount: 0,
      fee: Number(consultationFee) || 0,
      availableToday: false,
      slots: (availableSlots || []).map(t => ({ time: t, available: true })),
      tags: [specialty, area],
      about: about || '',
      qualification: qualification || 'MBBS',
      phone: phone || '',
      languages: ['Urdu', 'English'],
      onlineAvailable: onlineAvailable || false,
      onlineSlots: onlineSlots || [],
      appointmentTypes: onlineAvailable
        ? ['in-person', 'online']
        : ['in-person'],
      userId: user._id,
    })

    res.status(201).json({
      success: true,
      message: 'Doctor account created successfully! Pending verification.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    })

  } catch (error) {
    console.log('Doctor register error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Login user
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorProfile: user.role === 'doctor' ? user.doctorProfile : undefined,
      },
      token: generateToken(user._id),
    })

  } catch (error) {
    console.log('Login error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// @desc    Get my profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    res.json({ success: true, user })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { registerUser, registerDoctor, loginUser, getMe }