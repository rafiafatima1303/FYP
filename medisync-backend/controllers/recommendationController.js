const Doctor = require('../models/Doctor');
const mongoose = require('mongoose');

const calculateScore = (doctor, filters) => {
  let score = 0;
  const { area, specialty, maxFee } = filters;

  if (area && area !== 'All' && area !== 'All Areas' && doctor.area) {
    const doctorArea = doctor.area.toLowerCase();
    const searchArea = area.toLowerCase();
    if (doctorArea === searchArea) {
      score += 5;
    } else if (doctorArea.includes(searchArea) || searchArea.includes(doctorArea)) {
      score += 3;
    }
  }

  if (doctor.availableToday) {
    score += 4;
  }

  const docRating = doctor.rating || 4.0;
  score += (docRating / 5) * 3;

  const docExp = doctor.experience || 0;
  score += Math.min(docExp / 20, 1) * 2;

  const docFee = doctor.fee || doctor.consultationFee || 0;
  if (maxFee && docFee) {
    if (docFee <= maxFee * 0.5) score += 2;
    else if (docFee <= maxFee * 0.75) score += 1;
  } else if (docFee <= 1500) {
    score += 1;
  }

  if (specialty && specialty !== 'All' && specialty !== 'All Specialties' && doctor.specialty) {
    const docSpec = doctor.specialty.toLowerCase();
    const searchSpec = specialty.toLowerCase();
    if (docSpec === searchSpec || docSpec.includes(searchSpec)) {
      score += 3;
    }
  }

  return Math.round(score * 10) / 10;
};

const getRecommendationReason = (doctor, filters) => {
  const reasons = [];
  const searchArea = filters.area;
  const docFee = doctor.fee || doctor.consultationFee || 0;
  const docRating = doctor.rating || 0;
  const docExp = doctor.experience || 0;

  if (searchArea && searchArea !== 'All' && searchArea !== 'All Areas' && doctor.area?.toLowerCase() === searchArea.toLowerCase()) {
    reasons.push(`available in ${doctor.area}`);
  }
  if (doctor.availableToday) {
    reasons.push('available today');
  }
  if (docRating >= 4.8) {
    reasons.push(`top rated (${docRating}★)`);
  }
  if (docExp >= 10) {
    reasons.push(`${docExp} years experience`);
  }
  if (docFee > 0 && docFee <= 1500) {
    reasons.push('affordable fee');
  }

  if (reasons.length === 0) return 'Highly qualified specialist';

  return `Recommended due to ${reasons.join(', ')}`;
};

const getRecommendations = async (req, res) => {
  try {
    const { area, specialty, maxFee, limit = 6 } = req.query;
    let filter = {};

    if (specialty && specialty !== 'All' && specialty !== 'All Specialties') {
      filter.specialty = { $regex: specialty, $options: 'i' };
    }

    if (maxFee) {
      filter.fee = { $lte: Number(maxFee) };
    }

    const doctors = await Doctor.find(filter);

    const scored = doctors.map(doc => {
      const docObj = doc.toObject();
      docObj.id = docObj._id.toString(); 

      const score = calculateScore(docObj, { area, specialty, maxFee });
      const reason = getRecommendationReason(docObj, { area, specialty, maxFee });

      return {
        ...docObj,
        recommendationScore: score,
        recommendationReason: reason,
        isBestMatch: false,
      };
    });

    scored.sort((a, b) => b.recommendationScore - a.recommendationScore);

    if (scored.length > 0) {
      scored[0].isBestMatch = true;
    }

    const results = scored.slice(0, Number(limit));

    res.json({
      success: true,
      count: results.length,
      filters: { area, specialty, maxFee },
      recommendations: results,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getRecommendations };