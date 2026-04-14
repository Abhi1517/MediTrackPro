const express = require('express');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');

const router = express.Router();

// @route   DELETE dev/reset-db
// @desc    Reset database (development only)
// @access  Public (only in development)
router.delete('/reset-db', async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ message: 'This endpoint is only available in development' });
  }

  try {
    // Delete all users and medical records
    await User.deleteMany({});
    await MedicalRecord.deleteMany({});

    console.log('Database reset successfully');
    res.json({ message: 'Database reset successfully' });
  } catch (error) {
    console.error('Error resetting database:', error);
    res.status(500).json({ message: 'Error resetting database' });
  }
});

// @route   GET dev/users
// @desc    Get all users (development only)
// @access  Public (only in development)
router.get('/users', async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ message: 'This endpoint is only available in development' });
  }

  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

module.exports = router;
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTk1Y2YzNDhkZjBiOGQ5NTdjODFkMjQiLCJyb2xlIjoiZG9jdG9yIiwiaWF0IjoxNzczMDg2NDk1LCJleHAiOjE3NzMwOTAwOTV9.Y3GRyOh67HJwLaxu7Fu23hHVmVAo4C_17fT1C9PESiE
// 6995cf348df0b8d957c81d24
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTk0ODNiNjhlOWU5Y2E2ZTI4NDI1NGEiLCJyb2xlIjoicGF0aWVudCIsImlhdCI6MTc3MzA4Njg1MywiZXhwIjoxNzczMDkwNDUzfQ.WiFITWFK1d1U--iOzm9ieb_P-zRXQrusexctjkvSVLQ
// 69af28eccc26331cdf1fd018
// 69af2462d9ab6a4ce327e93c
// patient: 699483b68e9e9ca6e284254a
// doctor: 6995cf348df0b8d957c81d24