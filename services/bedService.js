const Bed = require('../models/Bed');
const Ward = require('../models/Ward');
const User = require('../models/User');

/**
 * Bed Service - Handles all bed management business logic
 */
class BedService {
  /**
   * Get all beds with populated ward and patient data
   */
  async getAllBeds() {
    try {
      const beds = await Bed.find({})
        .populate('ward', 'name')
        .populate('patient', 'name patientId')
        .sort({ 'ward.name': 1, bedNumber: 1 });

      return {
        success: true,
        data: beds
      };
    } catch (error) {
      console.error('Error fetching beds:', error);
      return {
        success: false,
        message: 'Error fetching beds',
        error: error.message
      };
    }
  }

  /**
   * Get beds by ward
   */
  async getBedsByWard(wardId) {
    try {
      const beds = await Bed.find({ ward: wardId })
        .populate('ward', 'name')
        .populate('patient', 'name patientId')
        .sort({ bedNumber: 1 });

      return {
        success: true,
        data: beds
      };
    } catch (error) {
      console.error('Error fetching beds by ward:', error);
      return {
        success: false,
        message: 'Error fetching beds by ward',
        error: error.message
      };
    }
  }

  /**
   * Get bed statistics
   */
  async getBedStats() {
    try {
      const stats = await Bed.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const totalBeds = stats.reduce((sum, stat) => sum + stat.count, 0);
      const available = stats.find(s => s._id === 'available')?.count || 0;
      const occupied = stats.find(s => s._id === 'occupied')?.count || 0;
      const cleaning = stats.find(s => s._id === 'cleaning')?.count || 0;

      return {
        success: true,
        data: {
          total: totalBeds,
          available,
          occupied,
          cleaning,
          occupancyRate: totalBeds > 0 ? ((occupied / totalBeds) * 100).toFixed(1) : 0
        }
      };
    } catch (error) {
      console.error('Error fetching bed stats:', error);
      return {
        success: false,
        message: 'Error fetching bed statistics',
        error: error.message
      };
    }
  }

  /**
   * Create beds for a ward
   */
  async createBeds(wardId, bedNumbers) {
    try {
      // Validate ward exists
      const ward = await Ward.findById(wardId);
      if (!ward) {
        return {
          success: false,
          message: 'Ward not found'
        };
      }

      // Check if any bed numbers already exist in this ward
      const existingBeds = await Bed.find({
        ward: wardId,
        bedNumber: { $in: bedNumbers }
      });

      if (existingBeds.length > 0) {
        const existingNumbers = existingBeds.map(bed => bed.bedNumber);
        return {
          success: false,
          message: `Bed numbers already exist: ${existingNumbers.join(', ')}`
        };
      }

      // Create bed documents
      const bedsToCreate = bedNumbers.map(bedNumber => ({
        ward: wardId,
        bedNumber: bedNumber.toString(),
        status: 'available'
      }));

      const createdBeds = await Bed.insertMany(bedsToCreate);

      return {
        success: true,
        message: `Successfully created ${createdBeds.length} beds`,
        data: createdBeds
      };
    } catch (error) {
      console.error('Error creating beds:', error);
      return {
        success: false,
        message: 'Error creating beds',
        error: error.message
      };
    }
  }

  /**
   * Assign a patient to a bed
   */
  async assignPatient(bedId, patientId, userId) {
    try {
      // Validate bed exists and is available
      const bed = await Bed.findById(bedId).populate('ward');
      if (!bed) {
        return {
          success: false,
          message: 'Bed not found'
        };
      }

      if (bed.status !== 'available') {
        return {
          success: false,
          message: `Bed is not available. Current status: ${bed.status}`
        };
      }

      // Validate patient exists and is a patient role
      const patient = await User.findById(patientId);
      if (!patient) {
        return {
          success: false,
          message: 'Patient not found'
        };
      }

      if (patient.role !== 'patient') {
        return {
          success: false,
          message: 'Selected user is not a patient'
        };
      }

      // Check if patient is already assigned to another bed
      const existingAssignment = await Bed.findOne({
        patient: patientId,
        status: 'occupied'
      });

      if (existingAssignment) {
        return {
          success: false,
          message: `Patient is already assigned to bed ${existingAssignment.bedNumber} in ${existingAssignment.ward.name}`
        };
      }

      // Assign patient to bed
      bed.patient = patientId;
      bed.status = 'occupied';
      bed.assignedAt = new Date();
      bed.dischargedAt = null;

      await bed.save();

      // Populate the updated bed
      await bed.populate('ward', 'name');
      await bed.populate('patient', 'name patientId');

      return {
        success: true,
        message: `Patient ${patient.name} assigned to bed ${bed.bedNumber}`,
        data: bed
      };
    } catch (error) {
      console.error('Error assigning patient to bed:', error);
      return {
        success: false,
        message: 'Error assigning patient to bed',
        error: error.message
      };
    }
  }

  /**
   * Discharge patient from bed
   */
  async dischargePatient(bedId, userId) {
    try {
      // Validate bed exists and is occupied
      const bed = await Bed.findById(bedId).populate('ward').populate('patient', 'name');
      if (!bed) {
        return {
          success: false,
          message: 'Bed not found'
        };
      }

      if (bed.status !== 'occupied') {
        return {
          success: false,
          message: `Bed is not occupied. Current status: ${bed.status}`
        };
      }

      // Discharge patient
      const patientName = bed.patient.name;
      bed.patient = null;
      bed.status = 'cleaning';
      bed.dischargedAt = new Date();

      await bed.save();

      return {
        success: true,
        message: `Patient ${patientName} discharged from bed ${bed.bedNumber}. Bed marked for cleaning.`,
        data: bed
      };
    } catch (error) {
      console.error('Error discharging patient from bed:', error);
      return {
        success: false,
        message: 'Error discharging patient from bed',
        error: error.message
      };
    }
  }

  /**
   * Mark bed as clean (available)
   */
  async markBedClean(bedId, userId) {
    try {
      // Validate bed exists and is in cleaning status
      const bed = await Bed.findById(bedId).populate('ward');
      if (!bed) {
        return {
          success: false,
          message: 'Bed not found'
        };
      }

      if (bed.status !== 'cleaning') {
        return {
          success: false,
          message: `Bed is not in cleaning status. Current status: ${bed.status}`
        };
      }

      // Mark bed as available
      bed.status = 'available';
      bed.dischargedAt = null;

      await bed.save();

      return {
        success: true,
        message: `Bed ${bed.bedNumber} is now available`,
        data: bed
      };
    } catch (error) {
      console.error('Error marking bed as clean:', error);
      return {
        success: false,
        message: 'Error marking bed as clean',
        error: error.message
      };
    }
  }

  /**
   * Get available patients for assignment
   */
  async getAvailablePatients() {
    try {
      // Get all patients not currently assigned to beds
      const occupiedBeds = await Bed.find({ status: 'occupied' }).select('patient');
      const occupiedPatientIds = occupiedBeds.map(bed => bed.patient).filter(id => id);

      const patients = await User.find({
        role: 'patient',
        _id: { $nin: occupiedPatientIds }
      }).select('name patientId email phone');

      return {
        success: true,
        data: patients
      };
    } catch (error) {
      console.error('Error fetching available patients:', error);
      return {
        success: false,
        message: 'Error fetching available patients',
        error: error.message
      };
    }
  }
}

module.exports = new BedService();