import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { generateRecordPDF } from '../Utils/pdfGenerator';
import axios from 'axios';

const RecordDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecord = useCallback(async () => {
    try {
      const response = await axios.get(`records/${id}`);
      setRecord(response.data);
    } catch (error) {
      console.error('Error loading record:', error);
      setError('Failed to load medical record');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await axios.delete(`records/${id}`);
        navigate('/records');
      } catch (error) {
        console.error('Error deleting record:', error);
        setError('Failed to delete record');
      }
    }
  };

  const handleDownloadPDF = () => {
    generateRecordPDF(record);
  };

  if (loading) {
    return <div className="loading">Loading record details...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/records')}>
          Back to Records
        </button>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="container">
        <div className="alert alert-error">Record not found</div>
        <button className="btn btn-secondary" onClick={() => navigate('/records')}>
          Back to Records
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="record-detail">
        <div className="record-header" style={{ marginBottom: '2rem' }}>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/records')}
            style={{ marginBottom: '1rem' }}
          >
            ← Back to Records
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{record.disease}</h1>
              <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                {user.role === 'patient' ? (
                  <>Dr. {record.doctorId?.name} - {record.doctorId?.specialization}</>
                ) : (
                  <>Patient: {record.patientId?.name} ({record.patientId?.patientId})</>
                )}
              </p>
              <p style={{ color: '#666' }}>
                Created: {new Date(record.createdAt).toLocaleDateString()} at {new Date(record.createdAt).toLocaleTimeString()}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span className={`record-type ${record.recordType}`}>
                {record.recordType.replace('-', ' ')}
              </span>

              <button
                className="btn btn-primary"
                onClick={handleDownloadPDF}
              >
                📄 Download PDF
              </button>

              {user.role === 'doctor' && (
                <button
                  className="btn btn-danger"
                  onClick={handleDelete}
                >
                  Delete Record
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Diagnosis</h3>
            <p style={{ lineHeight: '1.6' }}>{record.diagnosis}</p>
          </div>

          {record.treatment && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Treatment</h3>
              <p style={{ lineHeight: '1.6' }}>{record.treatment}</p>
            </div>
          )}

          {record.symptoms && record.symptoms.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Symptoms</h3>
              <ul style={{ paddingLeft: '1.5rem' }}>
                {record.symptoms.map((symptom, index) => (
                  <li key={index} style={{ marginBottom: '0.5rem' }}>{symptom}</li>
                ))}
              </ul>
            </div>
          )}

          {record.medications && record.medications.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Medications</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {record.medications.map((medication, index) => (
                  <div key={index} style={{
                    padding: '1rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '5px'
                  }}>
                    <h4 style={{ marginBottom: '0.5rem' }}>{medication.name}</h4>
                    <p style={{ margin: '0.25rem 0', color: '#666' }}>
                      <strong>Dosage:</strong> {medication.dosage}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#666' }}>
                      <strong>Frequency:</strong> {medication.frequency}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#666' }}>
                      <strong>Duration:</strong> {medication.duration}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {record.notes && (
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Additional Notes</h3>
            <p style={{ lineHeight: '1.6' }}>{record.notes}</p>
          </div>
        )}

        {record.followUpDate && (
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Follow-up Date</h3>
            <p style={{ fontSize: '1.1rem', color: '#007bff' }}>
              {new Date(record.followUpDate).toLocaleDateString()}
            </p>
          </div>
        )}

        {record.images && record.images.length > 0 && (
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Attachments</h3>
            <div className="grid grid-3">
              {record.images.map((image, index) => (
                <div key={index} style={{ textAlign: 'center' }}>
                  <img
                    src={image.url}
                    alt={image.description || `Medical image ${index + 1}`}
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '5px',
                      marginBottom: '0.5rem'
                    }}
                    onClick={() => window.open(image.url, '_blank')}
                  />
                  <p style={{ fontSize: '0.9rem', color: '#666' }}>
                    {image.description || `Image ${index + 1}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {user.role === 'patient' && record.patientId && (
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Patient Information</h3>
            <div className="grid grid-2">
              <div>
                <p><strong>Name:</strong> {record.patientId.name}</p>
                <p><strong>Patient ID:</strong> {record.patientId.patientId}</p>
              </div>
              <div>
                {record.patientId.bloodGroup && (
                  <p><strong>Blood Group:</strong> {record.patientId.bloodGroup}</p>
                )}
                {record.patientId.emergencyContact && (
                  <p><strong>Emergency Contact:</strong> {record.patientId.emergencyContact}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordDetail;