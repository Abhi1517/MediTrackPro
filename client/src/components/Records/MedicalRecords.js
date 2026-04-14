import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { generateRecordPDF } from '../Utils/pdfGenerator';
import axios from 'axios';

const MedicalRecords = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadRecords = useCallback(async () => {
    try {
      let response;
      if (user.role === 'patient') {
        response = await axios.get(`records/patient/${user.id}`);
      } else {
        response = await axios.get(`doctors/${user.id}/records`);
      }
      setRecords(response.data);
    } catch (error) {
      console.error('Error loading records:', error);
    } finally {
      setLoading(false);
    }
  }, [user.role, user.id]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords = records.filter(record => {
    if (filter === 'all') return true;
    return record.recordType === filter;
  });

  const handleDownloadRecord = async (recordId, e) => {
    e.stopPropagation(); // Prevent navigation to record detail

    try {
      const response = await axios.get(`records/${recordId}`);
      generateRecordPDF(response.data);
    } catch (error) {
      console.error('Error downloading record:', error);
    }
  };

  const recordTypes = ['all', 'consultation', 'lab-result', 'x-ray', 'prescription', 'other'];

  if (loading) {
    return <div className="loading">Loading medical records...</div>;
  }

  return (
    <div className="records-container">
      <div className="container">
        <div className="records-header">
          <h1 className="records-title">Medical Records</h1>
          {user.role === 'doctor' && (
            <button
              className="btn btn-primary"
              onClick={() => navigate('/add-record')}
            >
              Add New Record
            </button>
          )}
        </div>

        <div className="filter-section" style={{ marginBottom: '2rem' }}>
          <label style={{ marginRight: '1rem', fontWeight: '500' }}>Filter by type:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="form-control"
            style={{ width: 'auto', display: 'inline-block' }}
          >
            {recordTypes.map(type => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Records' : type.replace('-', ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="text-center" style={{ padding: '3rem' }}>
            <h3>No medical records found</h3>
            <p>
              {user.role === 'patient'
                ? 'You don\'t have any medical records yet.'
                : 'You haven\'t created any medical records yet.'
              }
            </p>
          </div>
        ) : (
          <div className="records-grid">
            {filteredRecords.map((record) => (
              <div
                key={record._id}
                className="record-card"
                onClick={() => navigate(`/records/${record._id}`)}
              >
                <div className="record-header">
                  <div>
                    <h4 className="record-disease">{record.disease}</h4>
                    {user.role === 'patient' ? (
                      <p className="record-doctor">
                        Dr. {record.doctorId?.name}
                        {record.doctorId?.specialization && ` - ${record.doctorId.specialization}`}
                      </p>
                    ) : (
                      <p className="record-doctor">
                        Patient: {record.patientId?.name} ({record.patientId?.patientId})
                      </p>
                    )}
                  </div>
                  <span className="record-date">
                    {new Date(record.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="record-diagnosis">
                  {record.diagnosis.length > 100
                    ? `${record.diagnosis.substring(0, 100)}...`
                    : record.diagnosis
                  }
                </p>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '1rem'
                }}>
                  <span className={`record-type ${record.recordType}`}>
                    {record.recordType.replace('-', ' ')}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {record.images && record.images.length > 0 && (
                      <span style={{ fontSize: '0.9rem', color: '#666' }}>
                        📎 {record.images.length} attachment{record.images.length > 1 ? 's' : ''}
                      </span>
                    )}

                    <button
                      onClick={(e) => handleDownloadRecord(record._id, e)}
                      className="btn btn-secondary"
                      style={{
                        padding: '5px 10px',
                        fontSize: '0.8rem',
                        backgroundColor: '#6c757d',
                        border: 'none'
                      }}
                    >
                      📄 PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalRecords;