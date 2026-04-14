import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const AddRecord = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedPatientId = searchParams.get('patientId');

  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    patientId: preSelectedPatientId || '',
    disease: '',
    diagnosis: '',
    treatment: '',
    symptoms: '',
    notes: '',
    recordType: 'consultation',
    followUpDate: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '' }]
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await axios.get('patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const searchPatients = async (query) => {
    if (query.length < 2) {
      loadPatients();
      return;
    }

    try {
      const response = await axios.get(`patients/search/${query}`);
      setPatients(response.data);
    } catch (error) {
      console.error('Error searching patients:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMedicationChange = (index, field, value) => {
    const updatedMedications = [...formData.medications];
    updatedMedications[index][field] = value;
    setFormData({
      ...formData,
      medications: updatedMedications
    });
  };

  const addMedication = () => {
    setFormData({
      ...formData,
      medications: [...formData.medications, { name: '', dosage: '', frequency: '', duration: '' }]
    });
  };

  const removeMedication = (index) => {
    const updatedMedications = formData.medications.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      medications: updatedMedications
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    searchPatients(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const submitData = new FormData();

      // Add form fields
      Object.keys(formData).forEach(key => {
        if (key === 'medications') {
          submitData.append(key, JSON.stringify(formData[key].filter(med => med.name)));
        } else if (key === 'symptoms') {
          const symptomsArray = formData[key].split(',').map(s => s.trim()).filter(s => s);
          submitData.append(key, JSON.stringify(symptomsArray));
        } else {
          submitData.append(key, formData[key]);
        }
      });

      // Add images
      images.forEach(image => {
        submitData.append('images', image);
      });

      const response = await axios.post('records', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Medical record created successfully!');
      setTimeout(() => {
        navigate(`/records/${response.data._id}`);
      }, 2000);

    } catch (error) {
      console.error('Error creating record:', error);
      setError(error.response?.data?.message || 'Failed to create record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Add New Medical Record</h2>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Search Patient</label>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              className="form-control"
              placeholder="Search by name or patient ID..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Select Patient *</label>
            <select
              name="patientId"
              value={formData.patientId}
              onChange={handleChange}
              className="form-control"
              required
            >
              <option value="">Choose a patient...</option>
              {patients.map(patient => (
                <option key={patient._id} value={patient._id}>
                  {patient.name} - {patient.patientId}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Disease/Condition *</label>
              <input
                type="text"
                name="disease"
                value={formData.disease}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select
                name="recordType"
                value={formData.recordType}
                onChange={handleChange}
                className="form-control"
              >
                <option value="consultation">Consultation</option>
                <option value="lab-result">Lab Result</option>
                <option value="x-ray">X-Ray</option>
                <option value="prescription">Prescription</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Diagnosis *</label>
            <textarea
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              className="form-control"
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Treatment</label>
            <textarea
              name="treatment"
              value={formData.treatment}
              onChange={handleChange}
              className="form-control"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Symptoms (comma-separated)</label>
            <input
              type="text"
              name="symptoms"
              value={formData.symptoms}
              onChange={handleChange}
              className="form-control"
              placeholder="fever, headache, nausea..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Medications</label>
            {formData.medications.map((medication, index) => (
              <div key={index} style={{
                border: '1px solid #ddd',
                borderRadius: '5px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Medication name"
                      value={medication.name}
                      onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Dosage"
                      value={medication.dosage}
                      onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Frequency"
                      value={medication.frequency}
                      onChange={(e) => handleMedicationChange(index, 'frequency', e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Duration"
                      value={medication.duration}
                      onChange={(e) => handleMedicationChange(index, 'duration', e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>
                {formData.medications.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedication(index)}
                    className="btn btn-danger"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Remove Medication
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addMedication}
              className="btn btn-secondary"
            >
              Add Medication
            </button>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Follow-up Date</label>
              <input
                type="date"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Medical Images</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="form-control"
              />
              <small style={{ color: '#666' }}>
                You can upload up to 5 images (max 5MB each)
              </small>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Additional Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="form-control"
              rows="3"
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => navigate('/records')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating Record...' : 'Create Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRecord;