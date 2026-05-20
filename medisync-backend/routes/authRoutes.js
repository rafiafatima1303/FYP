const express = require('express');
const router = express.Router();
const { registerUser, registerDoctor, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public Guest Authentication Endpoints
router.post('/register', registerUser);
router.post('/register-doctor', registerDoctor);
router.post('/login', loginUser);

// Protected Account Integrity Verification Hook
router.get('/me', protect, getMe);

module.exports = router;