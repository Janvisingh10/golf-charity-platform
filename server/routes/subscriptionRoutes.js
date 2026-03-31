const express = require('express');
const router = express.Router();
const {
  getSubscription,
  activateSubscription,
  cancelSubscription,
  getAllSubscriptions
} = require('../controllers/subscriptionController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getSubscription);
router.post('/activate', protect, activateSubscription);
router.post('/cancel', protect, cancelSubscription);
router.get('/all', protect, adminOnly, getAllSubscriptions);

module.exports = router;
