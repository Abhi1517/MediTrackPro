const Ward = require('../models/Ward');
const Bed = require('../models/Bed');

/**
 * Ward Service - Handles ward management business logic
 */
class WardService {
  /**
   * Get all wards
   */
  async getAllWards() {
    try {
      const wards = await Ward.find({}).sort({ name: 1 });

      return {
        success: true,
        data: wards
      };
    } catch (error) {
      console.error('Error fetching wards:', error);
      return {
        success: false,
        message: 'Error fetching wards',
        error: error.message
      };
    }
  }

  /**
   * Get ward by ID
   */
  async getWardById(wardId) {
    try {
      const ward = await Ward.findById(wardId);

      if (!ward) {
        return {
          success: false,
          message: 'Ward not found'
        };
      }

      return {
        success: true,
        data: ward
      };
    } catch (error) {
      console.error('Error fetching ward:', error);
      return {
        success: false,
        message: 'Error fetching ward',
        error: error.message
      };
    }
  }

  /**
   * Create a new ward
   */
  async createWard(wardData) {
    try {
      const { name, totalBeds, description } = wardData;

      // Check if ward name already exists
      const existingWard = await Ward.findOne({ name });
      if (existingWard) {
        return {
          success: false,
          message: `Ward with name '${name}' already exists`
        };
      }

      const ward = new Ward({
        name,
        totalBeds,
        description
      });

      await ward.save();

      return {
        success: true,
        message: `Ward '${name}' created successfully`,
        data: ward
      };
    } catch (error) {
      console.error('Error creating ward:', error);

      // Handle duplicate key error
      if (error.code === 11000) {
        return {
          success: false,
          message: 'Ward name already exists'
        };
      }

      return {
        success: false,
        message: 'Error creating ward',
        error: error.message
      };
    }
  }

  /**
   * Update ward
   */
  async updateWard(wardId, updateData) {
    try {
      const ward = await Ward.findById(wardId);

      if (!ward) {
        return {
          success: false,
          message: 'Ward not found'
        };
      }

      // Check if name is being updated and if it conflicts
      if (updateData.name && updateData.name !== ward.name) {
        const existingWard = await Ward.findOne({ name: updateData.name });
        if (existingWard) {
          return {
            success: false,
            message: `Ward with name '${updateData.name}' already exists`
          };
        }
      }

      // If totalBeds is being reduced, check current bed count
      if (updateData.totalBeds && updateData.totalBeds < ward.totalBeds) {
        const currentBedCount = await Bed.countDocuments({ ward: wardId });
        if (updateData.totalBeds < currentBedCount) {
          return {
            success: false,
            message: `Cannot reduce total beds below current bed count (${currentBedCount})`
          };
        }
      }

      Object.assign(ward, updateData);
      await ward.save();

      return {
        success: true,
        message: 'Ward updated successfully',
        data: ward
      };
    } catch (error) {
      console.error('Error updating ward:', error);
      return {
        success: false,
        message: 'Error updating ward',
        error: error.message
      };
    }
  }

  /**
   * Delete ward (only if no beds are assigned)
   */
  async deleteWard(wardId) {
    try {
      const ward = await Ward.findById(wardId);

      if (!ward) {
        return {
          success: false,
          message: 'Ward not found'
        };
      }

      // Check if ward has any beds
      const bedCount = await Bed.countDocuments({ ward: wardId });
      if (bedCount > 0) {
        return {
          success: false,
          message: `Cannot delete ward. ${bedCount} bed(s) are still assigned to this ward.`
        };
      }

      await Ward.findByIdAndDelete(wardId);

      return {
        success: true,
        message: `Ward '${ward.name}' deleted successfully`
      };
    } catch (error) {
      console.error('Error deleting ward:', error);
      return {
        success: false,
        message: 'Error deleting ward',
        error: error.message
      };
    }
  }

  /**
   * Get ward statistics
   */
  async getWardStats() {
    try {
      const wards = await Ward.find({}).sort({ name: 1 });

      const wardStats = await Promise.all(
        wards.map(async (ward) => {
          const beds = await Bed.find({ ward: ward._id });

          const stats = {
            total: beds.length,
            available: beds.filter(bed => bed.status === 'available').length,
            occupied: beds.filter(bed => bed.status === 'occupied').length,
            cleaning: beds.filter(bed => bed.status === 'cleaning').length
          };

          return {
            _id: ward._id,
            name: ward.name,
            totalBeds: ward.totalBeds,
            currentBeds: stats.total,
            available: stats.available,
            occupied: stats.occupied,
            cleaning: stats.cleaning,
            occupancyRate: stats.total > 0 ? ((stats.occupied / stats.total) * 100).toFixed(1) : 0
          };
        })
      );

      return {
        success: true,
        data: wardStats
      };
    } catch (error) {
      console.error('Error fetching ward stats:', error);
      return {
        success: false,
        message: 'Error fetching ward statistics',
        error: error.message
      };
    }
  }
}

module.exports = new WardService();