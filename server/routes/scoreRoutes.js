const express = require('express');
const router = express.Router();
const { getScores, addScore, deleteScore } = require('../controllers/scoreController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getScores);
router.post('/', protect, addScore);
router.delete('/:id', protect, deleteScore);

module.exports = router;
