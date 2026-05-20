const Doctor = require('../models/Doctor');

// @desc    Get all doctors with search and filter
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    const { search, specialty, area, availableToday, sort } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } },
        { hospital: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    // Safely filters out global placeholder options before running the query
    if (specialty && specialty !== 'All' && specialty !== 'All Specialties') {
      filter.specialty = specialty;
    }

    // Safely filters out global placeholder options before running the query
    if (area && area !== 'All' && area !== 'All Areas') {
      filter.area = area;
    }

    if (availableToday === 'true' || availableToday === true) {
      filter.availableToday = true;
    }

    let sortOption = {};
    if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'fee_low') sortOption = { fee: 1 };
    else if (sort === 'fee_high') sortOption = { fee: -1 };
    else if (sort === 'experience') sortOption = { experience: -1 };
    else sortOption = { rating: -1 };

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

const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const { specialty, limit = 4 } = req.query;
    let filter = { rating: { $gte: 4.5 } };

    if (specialty && specialty !== 'All' && specialty !== 'All Specialties') {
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

const addDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// @desc    Update doctor profile properties (Slots, Fee, Availability)
// @route   PUT /api/doctors/profile/update
// @access  Private (Doctor Only)
const updateDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.user._id;
    const { slots, fee, hospital, availableToday } = req.body;

    const updateFields = {};
    if (slots) updateFields.slots = slots;
    if (fee) updateFields.fee = Number(fee);
    if (hospital) updateFields.hospital = hospital;
    if (typeof availableToday !== 'undefined') updateFields.availableToday = availableToday;

    const updatedDoctor = await Doctor.findOneAndUpdate(
      { userId: doctorId },
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ success: false, message: 'Practitioner profile document not found.' });
    }

    res.json({
      success: true,
      message: 'Practice management settings synced successfully!',
      doctor: updatedDoctor
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { 
  getDoctors, 
  getDoctorById, 
  getRecommendations, 
  addDoctor,
  updateDoctorProfile // ◄ Added
};
