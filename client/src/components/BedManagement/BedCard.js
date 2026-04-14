import React from 'react';

const BedCard = ({ bed, onAssign, onDischarge, onMarkClean }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'occupied':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'cleaning':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return '🟢';
      case 'occupied':
        return '🔴';
      case 'cleaning':
        return '🟡';
      default:
        return '⚪';
    }
  };

  return (
    <div className={`border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${getStatusColor(bed.status)}`}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold">
            Bed {bed.bedNumber}
          </h3>
          <p className="text-sm opacity-75">
            {bed.ward.name} Ward
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl">{getStatusIcon(bed.status)}</div>
          <div className="text-xs font-medium capitalize">
            {bed.status}
          </div>
        </div>
      </div>

      {bed.patient && (
        <div className="mb-3 p-2 bg-white bg-opacity-50 rounded">
          <div className="text-sm font-medium">Patient:</div>
          <div className="text-sm">{bed.patient.name}</div>
          {bed.patient.patientId && (
            <div className="text-xs text-gray-600">ID: {bed.patient.patientId}</div>
          )}
        </div>
      )}

      {bed.assignedAt && (
        <div className="mb-3 text-xs text-gray-600">
          <div>Assigned: {new Date(bed.assignedAt).toLocaleDateString()}</div>
          {bed.dischargedAt && (
            <div>Discharged: {new Date(bed.dischargedAt).toLocaleDateString()}</div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        {bed.status === 'available' && (
          <button
            onClick={() => onAssign(bed)}
            className="flex-1 bg-blue-600 text-white text-sm py-2 px-3 rounded hover:bg-blue-700 transition-colors"
          >
            Assign
          </button>
        )}

        {bed.status === 'occupied' && (
          <button
            onClick={() => onDischarge(bed)}
            className="flex-1 bg-orange-600 text-white text-sm py-2 px-3 rounded hover:bg-orange-700 transition-colors"
          >
            Discharge
          </button>
        )}

        {bed.status === 'cleaning' && (
          <button
            onClick={() => onMarkClean(bed)}
            className="flex-1 bg-green-600 text-white text-sm py-2 px-3 rounded hover:bg-green-700 transition-colors"
          >
            Mark Clean
          </button>
        )}
      </div>
    </div>
  );
};

export default BedCard;