const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAllWards,
  getWardById,
  createWard,
  updateWard,
  deleteWard,
  getWardStats
} = require('../controllers/wardController');

// All ward routes require authentication
router.use(auth);

// GET wards - Get all wards
router.get('/', getAllWards);

// GET wards/stats - Get ward statistics
router.get('/stats', getWardStats);

// GET wards/:id - Get ward by ID
router.get('/:id', getWardById);

// POST wards - Create new ward
router.post('/', createWard);

// PUT wards/:id - Update ward
router.put('/:id', updateWard);

// DELETE wards/:id - Delete ward
router.delete('/:id', deleteWard);

module.exports = router;