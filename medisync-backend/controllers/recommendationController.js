const Doctor = require('../models/Doctor');
const mongoose = require('mongoose') 

// ── Smart scoring algorithm ──────────────────────
const calculateScore = (doctor, filters) => {
  let score = 0
  const { area, specialty, maxFee } = filters

  // 1. Location match (highest weight = 5 points)
  if (area && doctor.area) {
    const doctorArea = doctor.area.toLowerCase()
    const searchArea = area.toLowerCase()
    if (doctorArea === searchArea) {
      score += 5  // exact match
    } else if (doctorArea.includes(searchArea) || searchArea.includes(doctorArea)) {
      score += 3  // partial match
    }
  }

  // 2. Availability today (weight = 4 points)
  if (doctor.availableToday) {
    score += 4
  }

  // 3. Rating score (weight = 3 points)
  // Rating is 1-5, normalize to 0-3
  score += (doctor.rating / 5) * 3

  // 4. Experience score (weight = 2 points)
  // Cap experience at 20 years
  const expScore = Math.min(doctor.experience / 20, 1) * 2
  score += expScore

  // 5. Fee bonus (lower fee = higher score)
  if (maxFee && doctor.fee) {
    if (doctor.fee <= maxFee * 0.5) {
      score += 2  // very affordable
    } else if (doctor.fee <= maxFee * 0.75) {
      score += 1  // affordable
    }
  } else if (doctor.fee <= 1500) {
    score += 1  // generally affordable
  }

  // 6. Specialty match (weight = 3 points)
  if (specialty && doctor.specialty) {
    const docSpec = doctor.specialty.toLowerCase()
    const searchSpec = specialty.toLowerCase()
    if (docSpec === searchSpec || docSpec.includes(searchSpec)) {
      score += 3
    }
  }

  return Math.round(score * 10) / 10  // round to 1 decimal
}

// ── Generate recommendation reason ──────────────
const getRecommendationReason = (doctor, filters) => {
  const reasons = []

  if (filters.area && doctor.area?.toLowerCase() === filters.area.toLowerCase()) {
    reasons.push(`available in ${doctor.area}`)
  }
  if (doctor.availableToday) {
    reasons.push('available today')
  }
  if (doctor.rating >= 4.8) {
    reasons.push(`top rated (${doctor.rating}★)`)
  }
  if (doctor.experience >= 10) {
    reasons.push(`${doctor.experience} years experience`)
  }
  if (doctor.fee <= 1500) {
    reasons.push('affordable fee')
  }

  if (reasons.length === 0) return 'Highly qualified specialist'

  return `Recommended due to ${reasons.join(', ')}`
}

// @desc    Get smart recommendations
// @route   GET /api/recommendations
// @access  Public
const getRecommendations = async (req, res) => {
  try {
    const {
      area,
      specialty,
      maxFee,
      limit = 6,
    } = req.query

    // Build base filter
    let filter = {}

    if (specialty && specialty !== 'All') {
      filter.specialty = { $regex: specialty, $options: 'i' }
    }

    if (maxFee) {
      filter.fee = { $lte: Number(maxFee) }
    }

    // Get all matching doctors
    const doctors = await Doctor.find(filter)

    // Calculate score for each doctor
    const scored = doctors.map(doc => {
      const score = calculateScore(doc.toObject(), { area, specialty, maxFee })
      const reason = getRecommendationReason(doc.toObject(), { area, specialty, maxFee })

      return {
        ...doc.toObject(),
        recommendationScore: score,
        recommendationReason: reason,
        isBestMatch: false,
      }
    })

    // Sort by score (highest first)
    scored.sort((a, b) => b.recommendationScore - a.recommendationScore)

    // Mark top result as best match
    if (scored.length > 0) {
      scored[0].isBestMatch = true
    }

    // Return top N results
    const results = scored.slice(0, Number(limit))

    res.json({
      success: true,
      count: results.length,
      filters: { area, specialty, maxFee },
      recommendations: results,
    })

  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { getRecommendations }