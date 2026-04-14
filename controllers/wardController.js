const { body, validationResult } = require('express-validator');
const wardService = require('../services/wardService');

/**
 * @desc    Get all wards
 * @route   GET wards
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getAllWards = async (req, res) => {
  try {
    const result = await wardService.getAllWards();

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
    console.error('Error in getAllWards controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Get ward by ID
 * @route   GET wards/:id
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getWardById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ward ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ward ID format'
      });
    }

    const result = await wardService.getWardById(id);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Error in getWardById controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Create new ward
 * @route   POST wards
 * @access  Private/Admin
 */
exports.createWard = [
  // Validation
  body('name')
    .isIn(['ICU', 'General', 'Private', 'Emergency', 'Pediatric', 'Maternity'])
    .withMessage('Ward name must be one of: ICU, General, Private, Emergency, Pediatric, Maternity'),
  body('totalBeds')
    .isInt({ min: 1, max: 100 })
    .withMessage('Total beds must be between 1 and 100'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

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

      const result = await wardService.createWard(req.body);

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
      console.error('Error in createWard controller:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
];

/**
 * @desc    Update ward
 * @route   PUT wards/:id
 * @access  Private/Admin
 */
exports.updateWard = [
  // Validation
  body('name')
    .optional()
    .isIn(['ICU', 'General', 'Private', 'Emergency', 'Pediatric', 'Maternity'])
    .withMessage('Ward name must be one of: ICU, General, Private, Emergency, Pediatric, Maternity'),
  body('totalBeds')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Total beds must be between 1 and 100'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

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

      // Validate ward ID
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid ward ID format'
        });
      }

      // Check user role
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin role required.'
        });
      }

      const result = await wardService.updateWard(id, req.body);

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
      console.error('Error in updateWard controller:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
];

/**
 * @desc    Delete ward
 * @route   DELETE wards/:id
 * @access  Private/Admin
 */
exports.deleteWard = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ward ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ward ID format'
      });
    }

    // Check user role
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }

    const result = await wardService.deleteWard(id);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Error in deleteWard controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * @desc    Get ward statistics
 * @route   GET wards/stats
 * @access  Private (Admin, Doctor, Receptionist)
 */
exports.getWardStats = async (req, res) => {
  try {
    const result = await wardService.getWardStats();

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
    console.error('Error in getWardStats controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};