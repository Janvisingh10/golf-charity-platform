const express = require('express');
const router = express.Router();
const {
  getCharities,
  getCharityById,
  createCharity,
  updateCharity,
  deleteCharity,
  selectCharity
} = require('../controllers/charityController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getCharities);
router.get('/:id', protect, getCharityById);
router.post('/', protect, adminOnly, createCharity);
router.put('/select', protect, selectCharity);
router.put('/:id', protect, adminOnly, updateCharity);
router.delete('/:id', protect, adminOnly, deleteCharity);

module.exports = router;
