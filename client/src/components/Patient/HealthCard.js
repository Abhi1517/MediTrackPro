import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { generateHealthCardPDF } from '../Utils/pdfGenerator';
import axios from 'axios';

const HealthCard = () => {
  const { user } = useAuth();
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPatientData = useCallback(async () => {
    try {
      console.log('Loading patient data for user:', user);
      const userId = user._id || user.id;
      console.log('Using user ID:', userId);
      const response = await axios.get(`patients/${userId}`);
      console.log('Patient data response:', response.data);
      setPatientData(response.data);

    } catch (error) {
      console.error('Error loading patient data:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      setError(error.response?.data?.message || 'Failed to load patient data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadPatientData();
  }, [loadPatientData]);

  const handleDownloadPDF = async () => {
    await generateHealthCardPDF(patientData);
  };

  if (loading) {
    return <div className="loading">Loading health card...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <h2>Error Loading Health Card</h2>
          <p style={{ color: 'red' }}>{error}</p>
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              loadPatientData();
            }}
            className="btn btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!patientData) {
    return <div className="loading">No health card data available</div>;
  }

  return (
    <div className="health-card-container">
      <div className="container">
        <div className="health-card">
          <div className="health-card-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 'bold'
                }}>
                  M
                </div>
                <div>
                  <h2 className="health-card-title" style={{ margin: 0, fontSize: '1.2rem' }}>MEDITRACK</h2>
                  <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.9 }}>Digital Health Card</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Patient ID</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{patientData.patientId}</div>
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: '20px',
            alignItems: 'start',
            marginTop: '20px'
          }}>
            {/* Patient Information */}
            <div>
              <div style={{ marginBottom: '15px' }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>Full Name</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '600' }}>{patientData.name}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>Date of Birth</div>
                  <div style={{ fontSize: '0.9rem' }}>
                    {patientData.dateOfBirth
                      ? new Date(patientData.dateOfBirth).toLocaleDateString()
                      : 'Not provided'
                    }
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>Gender</div>
                  <div style={{ fontSize: '0.9rem' }}>{patientData.gender || 'Not provided'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>Phone</div>
                  <div style={{ fontSize: '0.9rem' }}>{patientData.phone || 'Not provided'}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>Email</div>
                  <div style={{ fontSize: '0.9rem' }}>{patientData.email || 'Not provided'}</div>
                </div>
              </div>
            </div>

            {/* Blood Group Badge - Enhanced */}
            {patientData.bloodGroup && (
              <div style={{
                backgroundColor: '#e74c3c',
                color: 'white',
                padding: '15px',
                borderRadius: '12px',
                textAlign: 'center',
                minWidth: '80px',
                boxShadow: '0 4px 12px rgba(231, 76, 60, 0.3)',
                border: '2px solid rgba(255,255,255,0.2)'
              }}>
                <div style={{ fontSize: '0.7rem', marginBottom: '4px', opacity: 0.9 }}>BLOOD GROUP</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '4px' }}>{patientData.bloodGroup}</div>
                <div style={{ fontSize: '1rem', opacity: 0.8 }}>⚕</div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
            paddingTop: '15px',
            borderTop: '1px solid rgba(255,255,255,0.2)'
          }}>
            <div>
              <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>Total Records: {patientData.recordsCount || 0}</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>Generated: {new Date().toLocaleDateString()}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={handleDownloadPDF}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  fontSize: '0.8rem',
                  padding: '8px 12px'
                }}
              >
                📄 Download PDF
              </button>

              <div style={{ fontSize: '1.5rem', opacity: 0.8 }}>⚕</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthCard;