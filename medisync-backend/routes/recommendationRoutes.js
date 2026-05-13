const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');

// GET /api/recommendations?area=D-Ground&specialty=Cardiology&maxFee=3000
router.get('/', getRecommendations);

module.exports = router;