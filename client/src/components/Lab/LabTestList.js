import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LabTestList = () => {
    const { user } = useAuth();
    const [tests, setTests] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadTests = async () => {
        setLoading(true);
        setError('');
        try {
            let url = 'labtests/';
            if (user.role === 'patient') url += user._id;
            else url += 'all';
            if (statusFilter) url += `?status=${statusFilter}`;
            const res = await axios.get(url);
            setTests(res.data);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch lab tests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTests(); }, [statusFilter]);

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card" style={{ margin: '0 auto', maxWidth: '900px' }}>
                <h2>Lab Tests</h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ maxWidth: '200px' }}>
                        <label>Filter by status</label>
                        <select className="form-control" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="">All</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In-Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    {(user.role === 'doctor' || user.role === 'admin' || user.role === 'receptionist') && (
                        <Link to="/labtests/create" className="btn btn-primary">+ New Test</Link>
                    )}
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {loading ? <p>Loading...</p> : tests.length === 0 ? <p>No lab tests found.</p> : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                {user.role !== 'patient' && <th>Patient</th>}
                                <th>Type</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tests.map(t => (
                                <tr key={t._id}>
                                    <td>{t._id}</td>
                                    {user.role !== 'patient' && <td>{t.patientId?.name || 'N/A'}</td>}
                                    <td>{t.testType}</td>
                                    <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                                    <td>{t.status}</td>
                                    <td>
                                        <Link to={`/labtests/${t._id}`} className="btn btn-sm btn-primary">View</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default LabTestList;
