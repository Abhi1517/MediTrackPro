const express = require('express');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET images/:filename
// @desc    Serve medical images
// @access  Private
router.get('/:filename', auth, (req, res) => {
  const { filename } = req.params;
  const imagePath = path.join(__dirname, '../uploads/medical-images', filename);

  // Check if file exists
  if (!fs.existsSync(imagePath)) {
    return res.status(404).json({ message: 'Image not found' });
  }

  // Send the file
  res.sendFile(imagePath);
});

module.exports = router;