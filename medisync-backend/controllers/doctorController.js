const Doctor = require('../models/Doctor');

// @desc    Get all doctors with search and filter
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    const { search, specialty, area, availableToday, sort } = req.query;

    // Build filter object
    let filter = {};

    // Search by name or hospital
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } },
        { hospital: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by specialty
    if (specialty && specialty !== 'All') {
      filter.specialty = specialty;
    }

    // Filter by area
    if (area && area !== 'All') {
      filter.area = area;
    }

    // Filter available today
    if (availableToday === 'true') {
      filter.availableToday = true;
    }

    // Sort options
    let sortOption = {};
    if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'fee_low') sortOption = { fee: 1 };
    else if (sort === 'fee_high') sortOption = { fee: -1 };
    else if (sort === 'experience') sortOption = { experience: -1 };
    else sortOption = { rating: -1 }; // default

    const doctors = await Doctor.find(filter).sort(sortOption);

    res.json({
      success: true,
      count: doctors.length,
      doctors,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    res.json({ success: true, doctor });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recommended doctors
// @route   GET /api/doctors/recommendations
// @access  Public
const getRecommendations = async (req, res) => {
  try {
    const { specialty, limit = 4 } = req.query;

    let filter = { rating: { $gte: 4.5 } };

    if (specialty) {
      filter.specialty = specialty;
    }

    const doctors = await Doctor.find(filter)
      .sort({ rating: -1, reviewCount: -1 })
      .limit(Number(limit));

    res.json({ success: true, count: doctors.length, doctors });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a new doctor (admin only)
// @route   POST /api/doctors
// @access  Private
const addDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDoctors, getDoctorById, getRecommendations, addDoctor };