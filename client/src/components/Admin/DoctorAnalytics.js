import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './DoctorAnalytics.css';

const DoctorAnalytics = () => {
    const [stats, setStats] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [selectedSpecialization, setSelectedSpecialization] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const token = localStorage.getItem('accessToken');
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (specializations.length > 0) {
            fetchStats(selectedSpecialization);
        }
    }, [selectedSpecialization]);

    const fetchData = async () => {
        try {
            setLoading(true);
            // Fetch specializations
            const specResponse = await axios.get(
                `${API_BASE_URL}admin/specializations`,
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const specs = specResponse.data.data || [];
            setSpecializations(specs);

            // Fetch initial stats (all doctors)
            await fetchStats('');
            setError(null);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError(err.response?.data?.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async (specialization) => {
        try {
            let url = `${API_BASE_URL}admin/doctor-stats`;
            if (specialization) {
                url += `?specialization=${encodeURIComponent(specialization)}`;
            }

            const response = await axios.get(url, {
                headers: {
                    'x-auth-token': token,
                    Authorization: `Bearer ${token}`
                }
            });

            setStats(response.data.data || []);
        } catch (err) {
            console.error('Error fetching doctor stats:', err);
            setError(err.response?.data?.message || 'Failed to load doctor statistics');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading analytics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h3>Error</h3>
                <p>{error}</p>
                <button onClick={fetchData} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="doctor-analytics">
            <div className="section-header">
                <h2>Doctor Analytics</h2>
                <p>Monitor doctor performance and patient treatment statistics</p>
            </div>

            <div className="filters">
                <div className="filter-group">
                    <label htmlFor="specialization">Filter by Specialization:</label>
                    <select
                        id="specialization"
                        value={selectedSpecialization}
                        onChange={e => setSelectedSpecialization(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">All Specializations</option>
                        {specializations.map(spec => (
                            <option key={spec._id} value={spec._id || ''}>
                                {spec._id} ({spec.approvedCount} approved)
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {stats.length === 0 ? (
                <div className="no-data">
                    <p>No data available for the selected filter.</p>
                </div>
            ) : (
                <div className="analytics-table-wrapper">
                    <table className="analytics-table">
                        <thead>
                            <tr>
                                <th>Doctor Name</th>
                                <th>Email</th>
                                <th>Specialization</th>
                                <th>License Number</th>
                                <th>Total Records</th>
                                <th>Patients Treated</th>
                                <th>Since</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.map(stat => (
                                <tr key={stat._id}>
                                    <td className="doctor-name">{stat.name}</td>
                                    <td className="email">{stat.email}</td>
                                    <td className="specialization">{stat.specialization || '-'}</td>
                                    <td className="license">{stat.licenseNumber || '-'}</td>
                                    <td className="records">
                                        <span className="badge">{stat.totalRecords}</span>
                                    </td>
                                    <td className="patients">
                                        <span className="badge badge-primary">{stat.totalPatients}</span>
                                    </td>
                                    <td className="date">
                                        {new Date(stat.registeredAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {stats.length > 0 && (
                <div className="analytics-summary">
                    <div className="summary-card">
                        <h4>Total Results</h4>
                        <p className="summary-value">{stats.length}</p>
                    </div>
                    <div className="summary-card">
                        <h4>Total Records</h4>
                        <p className="summary-value">
                            {stats.reduce((sum, stat) => sum + stat.totalRecords, 0)}
                        </p>
                    </div>
                    <div className="summary-card">
                        <h4>Total Patients Treated</h4>
                        <p className="summary-value">
                            {stats.reduce((sum, stat) => sum + stat.totalPatients, 0)}
                        </p>
                    </div>
                    <div className="summary-card">
                        <h4>Avg Patients per Doctor</h4>
                        <p className="summary-value">
                            {(
                                stats.reduce((sum, stat) => sum + stat.totalPatients, 0) / stats.length
                            ).toFixed(1)}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorAnalytics;
