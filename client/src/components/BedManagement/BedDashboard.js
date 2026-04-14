import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import BedCard from './BedCard';
import BedStats from './BedStats';
import PatientAssignmentModal from './PatientAssignmentModal';

const BedDashboard = () => {
  const [beds, setBeds] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    occupied: 0,
    cleaning: 0,
    occupancyRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBed, setSelectedBed] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [wards, setWards] = useState([]);
  const [selectedWard, setSelectedWard] = useState('all');
  const [message, setMessage] = useState(null);

  // Fetch beds data
  const fetchBeds = async () => {
    try {
      setLoading(true);
      const response = await api.get('/beds');
      setBeds(response.data.data);
    } catch (err) {
      setError('Failed to fetch beds data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch bed statistics
  const fetchStats = async () => {
    try {
      const response = await api.get('/beds/stats');
      setStats(response.data.data);
    } catch (err) {
      console.error('Failed to fetch bed stats:', err);
    }
  };

  // Fetch wards
  const fetchWards = async () => {
    try {
      const response = await api.get('/wards');
      setWards(response.data.data);
    } catch (err) {
      console.error('Failed to fetch wards:', err);
    }
  };

  useEffect(() => {
    fetchBeds();
    fetchStats();
    fetchWards();
  }, []);

  // Filter beds by ward
  const filteredBeds = selectedWard === 'all'
    ? beds
    : beds.filter(bed => bed.ward._id === selectedWard);

  // Handle bed assignment
  const handleAssignPatient = (bed) => {
    setSelectedBed(bed);
    setShowAssignModal(true);
  };

  // Handle patient assignment submission
  const handleAssignSubmit = async (bedId) => {
  try {
    const patientId = prompt("Enter Patient ID");

    if (!patientId) {
      alert("Patient ID required");
      return;
    }

    await api.put(`/beds/${bedId}/assign`, { patientId });

    alert("Bed assigned successfully");

    fetchBeds(); // refresh UI
  } catch (error) {
    console.error(error);
    alert("Error assigning bed");
  }
};
  // Handle patient discharge
  const handleDischargePatient = async (bed) => {
    if (!window.confirm(`Are you sure you want to discharge ${bed.patient.name} from bed ${bed.bedNumber}?`)) {
      return;
    }

    try {
      await api.put(`/beds/${bed._id}/discharge`);
      setMessage({ type: 'success', text: 'Patient discharged successfully' });
      fetchBeds();
      fetchStats();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to discharge patient' });
    }
  };

  // Handle mark bed as clean
  const handleMarkClean = async (bed) => {
    try {
      await api.put(`/beds/${bed._id}/clean`);
      setMessage({ type: 'success', text: 'Bed marked as clean' });
      fetchBeds();
      fetchStats();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to mark bed as clean' });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 text-lg font-semibold mb-4">{error}</div>
        <button
          onClick={() => {
            setError(null);
            setMessage(null);
            fetchBeds();
            fetchStats();
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Bed Management Dashboard</h1>
        <p className="text-gray-600">Monitor and manage hospital bed assignments</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`mb-4 p-4 rounded-md ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <div className="flex justify-between items-center">
            <span>{message.text}</span>
            <button
              onClick={() => setMessage(null)}
              className="text-lg font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <BedStats stats={stats} />

      {/* Ward Filter */}
      <div className="mb-6">
        <label htmlFor="ward-filter" className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Ward
        </label>
        <select
          id="ward-filter"
          value={selectedWard}
          onChange={(e) => setSelectedWard(e.target.value)}
          className="block w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Wards</option>
          {wards.map(ward => (
            <option key={ward._id} value={ward._id}>{ward.name}</option>
          ))}
        </select>
      </div>

      {/* Beds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredBeds.map(bed => (
          <BedCard
            key={bed._id}
            bed={bed}
            onAssign={handleAssignPatient}
            onDischarge={handleDischargePatient}
            onMarkClean={handleMarkClean}
          />
        ))}
      </div>

      {filteredBeds.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No beds found</div>
          <div className="text-gray-400 text-sm mt-2">
            {selectedWard === 'all' ? 'No beds have been created yet.' : 'No beds found in selected ward.'}
          </div>
        </div>
      )}

      {/* Patient Assignment Modal */}
      {showAssignModal && selectedBed && (
        <PatientAssignmentModal
          bed={selectedBed}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedBed(null);
          }}
          onAssign={handleAssignSubmit}
        />
      )}
    </div>
  );
};

export default BedDashboard;