const express = require('express');
const router = express.Router();
const { runDraw, getDrawResults } = require('../controllers/drawController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/run', protect, adminOnly, runDraw);
router.get('/results', protect, getDrawResults);

module.exports = router;
