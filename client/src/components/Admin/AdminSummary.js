import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminSummary.css';

const AdminSummary = () => {
    const [summary, setSummary] = useState(null);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const token = localStorage.getItem('accessToken');
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            setLoading(true);
            const [summaryRes, requestsRes] = await Promise.all([
                axios.get(
                    `${API_BASE_URL}admin/summary`,
                    {
                        headers: {
                            'x-auth-token': token,
                            Authorization: `Bearer ${token}`
                        }
                    }
                ),
                axios.get(
                    `${API_BASE_URL}admin/registration-requests`,
                    {
                        headers: {
                            'x-auth-token': token,
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
            ]);

            setSummary(summaryRes.data.data);
            setPendingRequests(requestsRes.data.data?.length || 0);
            setError(null);
        } catch (err) {
            console.error('Error fetching summary:', err);
            setError(err.response?.data?.message || 'Failed to load summary');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading summary...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h3>Error</h3>
                <p>{error}</p>
                <button onClick={fetchSummary} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    if (!summary) {
        return <div className="no-data">No summary data available.</div>;
    }

    return (
        <div className="admin-summary">
            <div className="section-header">
                <h2>Dashboard Summary</h2>
                <p>Real-time overview of your Meditrack system</p>
            </div>

            <div className="summary-grid">
                <div className="summary-card patients">
                    <div className="card-icon">👥</div>
                    <div className="card-content">
                        <h3>Total Patients</h3>
                        <p className="card-value">{summary.totalPatients}</p>
                    </div>
                </div>

                <div className="summary-card doctors">
                    <div className="card-icon">👨‍⚕️</div>
                    <div className="card-content">
                        <h3>Total Doctors</h3>
                        <p className="card-value">{summary.totalDoctors}</p>
                    </div>
                </div>

                <div className="summary-card approved">
                    <div className="card-icon">✓</div>
                    <div className="card-content">
                        <h3>Approved Doctors</h3>
                        <p className="card-value">{summary.approvedDoctors}</p>
                    </div>
                </div>

                <div className="summary-card pending">
                    <div className="card-icon">⏳</div>
                    <div className="card-content">
                        <h3>Pending Approvals</h3>
                        <p className="card-value">{summary.pendingDoctors}</p>
                        {summary.pendingDoctors > 0 && (
                            <p className="card-subtitle">Needs attention</p>
                        )}
                    </div>
                </div>

                <div className="summary-card new-requests">
                    <div className="card-icon">📋</div>
                    <div className="card-content">
                        <h3>New Registration Requests</h3>
                        <p className="card-value">{pendingRequests}</p>
                        {pendingRequests > 0 && (
                            <p className="card-subtitle">Review in Registration tab</p>
                        )}
                    </div>
                </div>

                <div className="summary-card rejected">
                    <div className="card-icon">✗</div>
                    <div className="card-content">
                        <h3>Rejected Doctors</h3>
                        <p className="card-value">{summary.rejectedDoctors}</p>
                    </div>
                </div>

                <div className="summary-card records">
                    <div className="card-icon">📋</div>
                    <div className="card-content">
                        <h3>Total Records</h3>
                        <p className="card-value">{summary.totalRecords}</p>
                    </div>
                </div>
            </div>

            <div className="statistics">
                <div className="stat-box">
                    <h4>Approval Rate</h4>
                    <p className="stat-value">
                        {summary.totalDoctors > 0
                            ? ((summary.approvedDoctors / summary.totalDoctors) * 100).toFixed(1)
                            : 0}
                        %
                    </p>
                    <p className="stat-label">of doctors approved</p>
                </div>

                <div className="stat-box">
                    <h4>Average Records</h4>
                    <p className="stat-value">
                        {summary.totalDoctors > 0
                            ? (summary.totalRecords / summary.totalDoctors).toFixed(1)
                            : 0}
                    </p>
                    <p className="stat-label">per doctor</p>
                </div>

                <div className="stat-box">
                    <h4>Patient to Doctor Ratio</h4>
                    <p className="stat-value">
                        {summary.totalDoctors > 0
                            ? (summary.totalPatients / summary.totalDoctors).toFixed(1)
                            : 0}
                        :1
                    </p>
                    <p className="stat-label">patients per doctor</p>
                </div>
            </div>

            <div className="doctor-breakdown">
                <h3>Doctor Status Breakdown</h3>
                <div className="breakdown-bars">
                    <div className="breakdown-bar">
                        <div className="label">
                            <span>Approved</span>
                            <span className="count">{summary.approvedDoctors}</span>
                        </div>
                        <div className="bar-container">
                            <div
                                className="bar approved"
                                style={{
                                    width: `${summary.totalDoctors > 0
                                        ? (summary.approvedDoctors / summary.totalDoctors) * 100
                                        : 0
                                        }%`
                                }}
                            ></div>
                        </div>
                    </div>

                    <div className="breakdown-bar">
                        <div className="label">
                            <span>Pending</span>
                            <span className="count">{summary.pendingDoctors}</span>
                        </div>
                        <div className="bar-container">
                            <div
                                className="bar pending"
                                style={{
                                    width: `${summary.totalDoctors > 0
                                        ? (summary.pendingDoctors / summary.totalDoctors) * 100
                                        : 0
                                        }%`
                                }}
                            ></div>
                        </div>
                    </div>

                    <div className="breakdown-bar">
                        <div className="label">
                            <span>Rejected</span>
                            <span className="count">{summary.rejectedDoctors}</span>
                        </div>
                        <div className="bar-container">
                            <div
                                className="bar rejected"
                                style={{
                                    width: `${summary.totalDoctors > 0
                                        ? (summary.rejectedDoctors / summary.totalDoctors) * 100
                                        : 0
                                        }%`
                                }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSummary;
