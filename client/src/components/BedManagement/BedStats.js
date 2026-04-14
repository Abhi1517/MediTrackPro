import React from 'react';

const BedStats = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Beds',
      value: stats.total,
      color: 'bg-blue-500',
      icon: '🏥'
    },
    {
      title: 'Available',
      value: stats.available,
      color: 'bg-green-500',
      icon: '🟢'
    },
    {
      title: 'Occupied',
      value: stats.occupied,
      color: 'bg-red-500',
      icon: '🔴'
    },
    {
      title: 'Cleaning',
      value: stats.cleaning,
      color: 'bg-yellow-500',
      icon: '🟡'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            </div>
            <div className={`w-12 h-12 ${card.color} rounded-full flex items-center justify-center text-white text-xl`}>
              {card.icon}
            </div>
          </div>
        </div>
      ))}

      {/* Occupancy Rate Card */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 md:col-span-2 lg:col-span-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Occupancy Rate</p>
            <p className="text-3xl font-bold text-gray-900">{stats.occupancyRate}%</p>
          </div>
          <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white text-xl">
            📊
          </div>
        </div>
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(stats.occupancyRate, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BedStats;