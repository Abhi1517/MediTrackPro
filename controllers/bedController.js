const { body, validationResult } = require('express-validator');
const bedService = require('../services/bedService');
const wardService = require('../services/wardService');

/**
 * @desc    Get all beds with ward and patient info
 * @route   GET beds
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getAllBeds = async (req, res) => {
  try {
    const result = await bedService.getAllBeds();

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    res.json({
      success: true,
      count: result.data.length,
      data: result.data
    });
  } catch (error) {
    console.error('Error in getAllBeds controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Get bed statistics
 * @route   GET beds/stats
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getBedStats = async (req, res) => {
  try {
    const result = await bedService.getBedStats();

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    res.json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Error in getBedStats controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Create beds for a ward
 * @route   POST beds
 * @access  Private/Admin
 */
exports.createBeds = [
  // Validation
  body('wardId')
    .isMongoId()
    .withMessage('Valid ward ID is required'),
  body('bedNumbers')
    .isArray({ min: 1 })
    .withMessage('At least one bed number is required'),
  body('bedNumbers.*')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Bed numbers must be non-empty strings'),

  async (req, res) => {
    try {
      // Check user role first
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { wardId, bedNumbers } = req.body;

      const result = await bedService.createBeds(wardId, bedNumbers);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message
        });
      }

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      console.error('Error in createBeds controller:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
];

/**
 * @desc    Assign patient to bed
 * @route   PUT beds/:id/assign
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.assignPatient = [
  // Validation
  body('patientId')
    .isMongoId()
    .withMessage('Valid patient ID is required'),

  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { patientId } = req.body;

      // Validate bed ID
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid bed ID format'
        });
      }

      const result = await bedService.assignPatient(id, patientId, req.user.userId);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      console.error('Error in assignPatient controller:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
];

/**
 * @desc    Discharge patient from bed
 * @route   PUT beds/:id/discharge
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.dischargePatient = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate bed ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bed ID format'
      });
    }

    const result = await bedService.dischargePatient(id, req.user.userId);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    console.error('Error in dischargePatient controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Mark bed as clean
 * @route   PUT beds/:id/clean
 * @access  Private (Admin, Receptionist)
 */
exports.markBedClean = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate bed ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bed ID format'
      });
    }

    // Check user role
    if (!['admin', 'receptionist'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin or Receptionist role required.'
      });
    }

    const result = await bedService.markBedClean(id, req.user.userId);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    console.error('Error in markBedClean controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Get available patients for assignment
 * @route   GET beds/available-patients
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getAvailablePatients = async (req, res) => {
  try {
    const result = await bedService.getAvailablePatients();

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    res.json({
      success: true,
      count: result.data.length,
      data: result.data
    });
  } catch (error) {
    console.error('Error in getAvailablePatients controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};