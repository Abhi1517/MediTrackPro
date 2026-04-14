import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateLabTest = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patientId: '', testType: '', cost: 0, notes: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await axios.get('patients');
      setPatients(res.data);
    } catch (err) {
      console.error('Failed to load patients', err);
    }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('labtests', form);
      navigate(`/labtests/${res.data._id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create lab test');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="card" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h2>Create Lab Test</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Patient</label>
            <select name="patientId" value={form.patientId} onChange={handleChange} className="form-control" required>
              <option value="">Choose a patient...</option>
              {patients.map(p => (
                <option key={p._id} value={p._id}>{p.name} - {p.patientId}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Test Type</label>
            <input name="testType" value={form.testType} onChange={handleChange} className="form-control" required />
          </div>

          <div className="form-group">
            <label>Cost (₹)</label>
            <input name="cost" type="number" value={form.cost} onChange={handleChange} className="form-control" />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} className="form-control" />
          </div>

          <button className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Test'}</button>
        </form>
      </div>
    </div>
  );
};

export default CreateLabTest;
