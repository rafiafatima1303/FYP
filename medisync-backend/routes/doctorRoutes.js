const express = require('express');
const router = express.Router();
const { getDoctors, getDoctorById, getRecommendations, addDoctor, updateDoctorProfile } = require('../controllers/doctorController');
const { protect, doctorOnly } = require('../middleware/authMiddleware');

// ✅ Specific static routes FIRST
router.get('/', getDoctors);
router.get('/recommendations', getRecommendations);
router.put('/profile/update', protect, doctorOnly, updateDoctorProfile);
router.post('/', protect, addDoctor);

// ✅ Wildcard param route LAST
router.get('/:id', getDoctorById);

module.exports = router;