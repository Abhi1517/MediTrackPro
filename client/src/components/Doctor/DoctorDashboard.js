import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalRecords: 0,
    recentRecords: []
  });
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const [patientsResponse, recordsResponse] = await Promise.all([
        axios.get(`doctors/${user.id}/patients`),
        axios.get(`doctors/${user.id}/records`)
      ]);

      setStats({
        totalPatients: patientsResponse.data.length,
        totalRecords: recordsResponse.data.length,
        recentRecords: recordsResponse.data.slice(0, 5)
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
          <h1 className="dashboard-title">Welcome, Dr. {user.name}!</h1>
          <p className="dashboard-subtitle">
            {user.specialization && `${user.specialization} Specialist`} | Manage patient records
          </p>
        </div>

        <div className="dashboard-grid">
          <div
            className="dashboard-card"
            onClick={() => navigate('/add-record')}
          >
            <div className="card-icon add">➕</div>
            <h3 className="card-title">Add New Record</h3>
            <p className="card-description">
              Create a new medical record for a patient
            </p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/patient-search')}
          >
            <div className="card-icon patients">🔍</div>
            <h3 className="card-title">Search Patient History</h3>
            <p className="card-description">
              Search any patient by ID and view their complete medical history
            </p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/records')}
          >
            <div className="card-icon records">📋</div>
            <h3 className="card-title">View All Records</h3>
            <p className="card-description">
              Access and manage all medical records
            </p>
            <div className="card-stats">
              <strong>{stats.totalRecords}</strong> total records
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon patients">👥</div>
            <h3 className="card-title">My Patients</h3>
            <p className="card-description">
              View patients under your care
            </p>
            <div className="card-stats">
              <strong>{stats.totalPatients}</strong> patients
            </div>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate('/invoices')}
          >
            <div className="card-icon patients">💰</div>
            <h3 className="card-title">Invoices</h3>
            <p className="card-description">
              Generate and view patient billing
            </p>
          </div>
        </div>

        {stats.recentRecords.length > 0 && (
          <div className="recent-records">
            <h2>Recent Records Created</h2>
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
                        Patient: {record.patientId?.name} ({record.patientId?.patientId})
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

export default DoctorDashboard;