import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRecordPDF } from '../Utils/pdfGenerator';
import axios from 'axios';

const PatientSearch = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [patientHistory, setPatientHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    setPatientHistory(null);

    try {
      // Try to search by Patient ID first
      const response = await axios.get(`records/by-patient-id/${searchTerm.trim()}`);
      setPatientHistory(response.data);
      setSearchResults([]);
    } catch (error) {
      // If not found by Patient ID, search by name
      try {
        const searchResponse = await axios.get(`patients/search/${searchTerm.trim()}`);
        setSearchResults(searchResponse.data);
        setPatientHistory(null);
      } catch (searchError) {
        setError('No patients found matching your search');
        setSearchResults([]);
        setPatientHistory(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRecord = async (recordId, e) => {
    e.stopPropagation();

    try {
      const response = await axios.get(`records/${recordId}`);
      generateRecordPDF(response.data);
    } catch (error) {
      console.error('Error downloading record:', error);
    }
  };

  const viewPatientHistory = async (patientId) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`records/by-patient-id/${patientId}`);
      setPatientHistory(response.data);
      setSearchResults([]);
    } catch (error) {
      setError('Failed to load patient history');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="card">
        <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>
          Search Patient History
        </h2>

        {/* Search Form */}
        <form onSubmit={handleSearch} style={{ marginBottom: '2rem' }}>
          <div className="form-group">
            <label className="form-label">
              Search by Patient ID or Name
            </label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                placeholder="Enter Patient ID (e.g., MED000001) or patient name..."
                style={{ flex: 1 }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '2rem' }}>
            {error}
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h3>Search Results:</h3>
            <div className="grid">
              {searchResults.map((patient) => (
                <div key={patient._id} className="card" style={{ cursor: 'pointer' }}>
                  <h4>{patient.name}</h4>
                  <p><strong>Patient ID:</strong> {patient.patientId}</p>
                  <p><strong>Email:</strong> {patient.email}</p>
                  {patient.phone && <p><strong>Phone:</strong> {patient.phone}</p>}
                  {patient.bloodGroup && <p><strong>Blood Group:</strong> {patient.bloodGroup}</p>}
                  <button
                    onClick={() => viewPatientHistory(patient.patientId)}
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                  >
                    View Medical History
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Patient History */}
        {patientHistory && (
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem',
              padding: '1rem',
              backgroundColor: '#f8f9fa',
              borderRadius: '5px'
            }}>
              <div>
                <h3>Patient: {patientHistory.patient.name}</h3>
                <p><strong>Patient ID:</strong> {patientHistory.patient.patientId}</p>
                <p><strong>Email:</strong> {patientHistory.patient.email}</p>
                {patientHistory.patient.bloodGroup && (
                  <p><strong>Blood Group:</strong> {patientHistory.patient.bloodGroup}</p>
                )}
              </div>
              <div>
                <button
                  onClick={() => navigate(`/add-record?patientId=${patientHistory.patient._id}`)}
                  className="btn btn-success"
                >
                  Add New Record
                </button>
              </div>
            </div>

            <h4>Medical History ({patientHistory.records.length} records)</h4>

            {patientHistory.records.length === 0 ? (
              <div className="text-center" style={{ padding: '2rem' }}>
                <p>No medical records found for this patient.</p>
                <button
                  onClick={() => navigate(`/add-record?patientId=${patientHistory.patient._id}`)}
                  className="btn btn-primary"
                >
                  Create First Record
                </button>
              </div>
            ) : (
              <div className="records-grid">
                {patientHistory.records.map((record) => (
                  <div
                    key={record._id}
                    className="record-card"
                    onClick={() => navigate(`/records/${record._id}`)}
                  >
                    <div className="record-header">
                      <div>
                        <h4 className="record-disease">{record.disease}</h4>
                        <p className="record-doctor">
                          Dr. {record.doctorId?.name}
                          {record.doctorId?.specialization && ` - ${record.doctorId.specialization}`}
                        </p>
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
        )}
      </div>
    </div>
  );
};

export default PatientSearch;