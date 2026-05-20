const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');

// Smart Scoring Engine Hook (Triggers when filters update)
router.get('/', getRecommendations);

module.exports = router;