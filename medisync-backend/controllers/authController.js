const User = require('../models/User');
const Doctor = require('../models/Doctor');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');

const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      role: (role || 'patient').toLowerCase().trim(),
    });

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
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password, phone,
      specialty, hospital, hospitalName, area,
      consultationFee, experience, qualification,
      availableDays, availableSlots,
      onlineAvailable, onlineSlots, about,
    } = req.body;

    const validatedHospital = hospitalName || hospital;
    const normalizedEmail = email.toLowerCase().trim();

    if (!name || !email || !password || !specialty || !validatedHospital) {
      return res.status(400).json({
        success: false,
        message: 'Registration rejected: Please complete all required profile fields.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account is already linked to this email address.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      role: 'doctor',
    });

    await Doctor.create({
      name,
      specialty,
      location: 'Faisalabad',
      area,
      hospital: validatedHospital,
      experience: Number(experience) || 0,
      rating: 4.5,
      reviewCount: 1,
      fee: Number(consultationFee) || 0,
      availableToday: true,
      slots: (availableSlots || []).map(t => ({ time: t, available: true })),
      tags: [specialty, area],
      about: about || '',
      qualification: qualification || 'MBBS',
      phone: phone || '',
      languages: ['Urdu', 'English'],
      onlineAvailable: !!onlineAvailable,
      onlineSlots: onlineSlots || [],
      userId: user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Doctor account registered successfully!',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('linkedDoctorProfile');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials provided.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials provided.' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role.toLowerCase().trim(),
        doctorProfile: user.role === 'doctor' ? user.linkedDoctorProfile : undefined,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('linkedDoctorProfile');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerUser, registerDoctor, loginUser, getMe };