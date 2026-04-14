import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRecords: 0,
    recentRecords: []
  });
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const response = await axios.get(`records/patient/${user.id}`);
      setStats({
        totalRecords: response.data.length,
        recentRecords: response.data.slice(0, 3)
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Welcome back, {user.name}!</h1>
          <p className="dashboard-subtitle">
            Patient ID: {user.patientId} | Manage your medical records
          </p>
        </div>

        <div className="dashboard-grid">
          <div
            className="dashboard-card"
            onClick={() => navigate('/records')}
          >
            <div className="card-icon records">📋</div>
            <h3 className="card-title">View Medical Records</h3>
            <p className="card-description">
              Access all your medical records and treatment history
            </p>
            <div className="card-stats">
              <strong>{stats.totalRecords}</strong> total records
            </div>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/health-card')}
          >
            <div className="card-icon health">🏥</div>
            <h3 className="card-title">My Health E-Card</h3>
            <p className="card-description">
              View your digital health card with essential information
            </p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/invoices')}
          >
            <div className="card-icon patients">💰</div>
            <h3 className="card-title">My Invoices</h3>
            <p className="card-description">
              Check billing details and make payments
            </p>
          </div>
        </div>

        {stats.recentRecords.length > 0 && (
          <div className="recent-records">
            <h2>Recent Medical Records</h2>
            <div className="records-grid">
              {stats.recentRecords.map((record) => (
                <div
                  key={record._id}
                  className="record-card"
                  onClick={() => navigate(`/records/${record._id}`)}
                >
                  <div className="record-header">
                    <div>
                      <h4 className="record-disease">{record.disease}</h4>
                      <p className="record-doctor">
                        Dr. {record.doctorId?.name} - {record.doctorId?.specialization}
                      </p>
                    </div>
                    <span className="record-date">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="record-diagnosis">{record.diagnosis}</p>
                  <span className={`record-type ${record.recordType}`}>
                    {record.recordType}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;