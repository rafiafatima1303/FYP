const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  getRecommendations,
  addDoctor,
} = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getDoctors);                        // GET /api/doctors
router.get('/recommendations', getRecommendations); // GET /api/doctors/recommendations
router.get('/:id', getDoctorById);                  // GET /api/doctors/:id

// Protected route
router.post('/', protect, addDoctor);               // POST /api/doctors

module.exports = router;