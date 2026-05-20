const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 1. Define the 'protect' function first
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const userId = decoded.id || decoded._id;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
      }

      req.user = await User.findById(userId).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
};

// 2. Define role-based guards using the normalized logic
const doctorOnly = (req, res, next) => {
  const userRole = req.user?.role?.toString().trim().toLowerCase();
  if (req.user && userRole === 'doctor') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Access denied. Practitioner credentials required.' });
  }
};

const patientOnly = (req, res, next) => {
  const userRole = req.user?.role?.toString().trim().toLowerCase();
  if (req.user && userRole === 'patient') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Access denied. Patient credentials required.' });
  }
};

// 3. Export everything AFTER definitions
module.exports = { protect, patientOnly, doctorOnly };