const express = require('express');
const router = express.Router();
const { getWinners, getMyWinnings, submitProof, verifyWinner } = require('../controllers/winnerController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getWinners);
router.get('/my', protect, getMyWinnings);
router.post('/proof', protect, submitProof);
router.post('/verify', protect, adminOnly, verifyWinner);

module.exports = router;
