const jwt = require('jsonwebtoken');
const User = require('../models/User');

// This middleware protects private routes
// It checks if a valid JWT token is in the request header
const protect = async (req, res, next) => {
  let token;

  // Check if token exists in Authorization header
  // Format: "Bearer eyJhbGc..."
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token (remove "Bearer " prefix)
      token = req.headers.authorization.split(' ')[1];

      // Verify the token using our secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user and attach to request (minus password)
      req.user = await User.findById(decoded.id).select('-password');

      next(); // move to the next function (the controller)

    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const protect = async (req, res, next) => {
  let token
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select('-password')
      next()
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' })
    }
  }
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' })
  }
}

// Only allow doctors
const doctorOnly = (req, res, next) => {
  if (req.user && req.user.role === 'doctor') {
    next()
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Doctors only.' })
  }
}

// Only allow patients
const patientOnly = (req, res, next) => {
  if (req.user && req.user.role === 'patient') {
    next()
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Patients only.' })
  }
}

module.exports = { protect, doctorOnly, patientOnly }

module.exports = { protect };