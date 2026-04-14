import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './PendingDoctors.css';

const PendingDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [rejectReason, setRejectReason] = useState({});
    const [showRejectModal, setShowRejectModal] = useState(null);

    const token = localStorage.getItem('accessToken');
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchPendingDoctors();
    }, []);

    const fetchPendingDoctors = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_BASE_URL}admin/pending-doctors`,
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setDoctors(response.data.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching pending doctors:', err);
            setError(err.response?.data?.message || 'Failed to load pending doctors');
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (doctorId) => {
        try {
            setActionLoading(doctorId);
            const response = await axios.put(
                `${API_BASE_URL}admin/approve/${doctorId}`,
                {},
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update local state
            setDoctors(doctors.filter(d => d._id !== doctorId));
            alert('Doctor approved successfully!');
        } catch (err) {
            console.error('Error approving doctor:', err);
            alert(err.response?.data?.message || 'Failed to approve doctor');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (doctorId) => {
        try {
            setActionLoading(doctorId);
            const reason = rejectReason[doctorId] || '';

            const response = await axios.put(
                `${API_BASE_URL}admin/reject/${doctorId}`,
                { reason },
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update local state
            setDoctors(doctors.filter(d => d._id !== doctorId));
            setShowRejectModal(null);
            setRejectReason({});
            alert('Doctor rejected successfully!');
        } catch (err) {
            console.error('Error rejecting doctor:', err);
            alert(err.response?.data?.message || 'Failed to reject doctor');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading pending doctors...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h3>Error</h3>
                <p>{error}</p>
                <button onClick={fetchPendingDoctors} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="pending-doctors">
            <div className="section-header">
                <h2>Pending Doctor Approvals</h2>
                <p className="count">{doctors.length} doctors waiting for approval</p>
            </div>

            {doctors.length === 0 ? (
                <div className="no-data">
                    <p>All doctors have been reviewed. No pending approvals.</p>
                </div>
            ) : (
                <div className="doctors-grid">
                    {doctors.map(doctor => (
                        <div key={doctor._id} className="doctor-card">
                            <div className="doctor-header">
                                <h3>{doctor.name}</h3>
                                <span className="status-badge pending">Pending</span>
                            </div>

                            <div className="doctor-details">
                                <div className="detail-item">
                                    <label>Email:</label>
                                    <p>{doctor.email}</p>
                                </div>

                                <div className="detail-item">
                                    <label>Specialization:</label>
                                    <p>{doctor.specialization || 'Not specified'}</p>
                                </div>

                                <div className="detail-item">
                                    <label>License Number:</label>
                                    <p>{doctor.licenseNumber || 'Not provided'}</p>
                                </div>

                                <div className="detail-item">
                                    <label>Phone:</label>
                                    <p>{doctor.phone || 'Not provided'}</p>
                                </div>

                                <div className="detail-item">
                                    <label>Registered At:</label>
                                    <p>{new Date(doctor.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="doctor-actions">
                                <button
                                    className="btn btn-approve"
                                    onClick={() => handleApprove(doctor._id)}
                                    disabled={actionLoading === doctor._id}
                                >
                                    {actionLoading === doctor._id ? 'Approving...' : '✓ Approve'}
                                </button>
                                <button
                                    className="btn btn-reject"
                                    onClick={() => setShowRejectModal(doctor._id)}
                                    disabled={actionLoading === doctor._id}
                                >
                                    ✗ Reject
                                </button>
                            </div>

                            {showRejectModal === doctor._id && (
                                <div className="reject-modal">
                                    <div className="modal-content">
                                        <h4>Reject Doctor Application</h4>
                                        <textarea
                                            placeholder="Enter reason for rejection (optional)"
                                            value={rejectReason[doctor._id] || ''}
                                            onChange={e =>
                                                setRejectReason({ ...rejectReason, [doctor._id]: e.target.value })
                                            }
                                            className="reason-input"
                                        />
                                        <div className="modal-actions">
                                            <button
                                                className="btn btn-confirm"
                                                onClick={() => handleReject(doctor._id)}
                                                disabled={actionLoading === doctor._id}
                                            >
                                                {actionLoading === doctor._id ? 'Processing...' : 'Confirm Rejection'}
                                            </button>
                                            <button
                                                className="btn btn-cancel"
                                                onClick={() => setShowRejectModal(null)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PendingDoctors;
