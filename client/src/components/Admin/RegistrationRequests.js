import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './RegistrationRequests.css';

const RegistrationRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [rejectionReason, setRejectionReason] = useState({});
    const [showRejectModal, setShowRejectModal] = useState(null);

    const token = localStorage.getItem('accessToken');
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_BASE_URL}admin/registration-requests`,
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setRequests(response.data.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching requests:', err);
            setError(err.response?.data?.message || 'Failed to load registration requests');
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (requestId) => {
        try {
            setActionLoading(requestId);
            const response = await axios.put(
                `${API_BASE_URL}admin/approve-request/${requestId}`,
                {},
                {
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRequests(requests.filter(r => r._id !== requestId));
            alert('✅ Doctor approved! Account created and email sent.');
        } catch (err) {
            console.error('Error approving request:', err);
            alert(err.response?.data?.message || 'Failed to approve request');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (requestId) => {
        try {
            setActionLoading(requestId);
            const reason = rejectionReason[requestId] || '';

            const response = await axios.delete(
                `${API_BASE_URL}admin/reject-request/${requestId}`,
                {
                    data: { reason },
                    headers: {
                        'x-auth-token': token,
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRequests(requests.filter(r => r._id !== requestId));
            setShowRejectModal(null);
            setRejectionReason({});
            alert('❌ Request rejected and deleted. Email notification sent.');
        } catch (err) {
            console.error('Error rejecting request:', err);
            alert(err.response?.data?.message || 'Failed to reject request');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading registration requests...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h3>Error</h3>
                <p>{error}</p>
                <button onClick={fetchRequests} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="registration-requests">
            <div className="section-header">
                <h2>📋 New Registration Requests</h2>
                <p className="count">
                    {requests.length} doctor{requests.length !== 1 ? 's' : ''} awaiting approval
                </p>
            </div>

            {requests.length === 0 ? (
                <div className="no-data">
                    <p>✅ All registration requests have been reviewed!</p>
                </div>
            ) : (
                <div className="requests-grid">
                    {requests.map(request => (
                        <div key={request._id} className="request-card">
                            <div className="request-header">
                                <h3>{request.name}</h3>
                                <span className="status-badge submitted">Submitted</span>
                            </div>

                            <div className="request-details">
                                <div className="detail-item">
                                    <label>Email:</label>
                                    <p>{request.email}</p>
                                </div>

                                <div className="detail-item">
                                    <label>Specialization:</label>
                                    <p className="specialty-badge">{request.specialization}</p>
                                </div>

                                <div className="detail-item">
                                    <label>License Number:</label>
                                    <p>{request.licenseNumber}</p>
                                </div>

                                {request.phone && (
                                    <div className="detail-item">
                                        <label>Phone:</label>
                                        <p>{request.phone}</p>
                                    </div>
                                )}

                                {request.address && (
                                    <div className="detail-item">
                                        <label>Address:</label>
                                        <p>{request.address}</p>
                                    </div>
                                )}

                                <div className="detail-item">
                                    <label>Submitted:</label>
                                    <p>{new Date(request.submittedAt).toLocaleDateString()} {new Date(request.submittedAt).toLocaleTimeString()}</p>
                                </div>
                            </div>

                            <div className="request-actions">
                                <button
                                    className="btn btn-approve"
                                    onClick={() => handleApprove(request._id)}
                                    disabled={actionLoading === request._id}
                                >
                                    {actionLoading === request._id ? 'Approving...' : '✓ Create Account'}
                                </button>
                                <button
                                    className="btn btn-reject"
                                    onClick={() => setShowRejectModal(request._id)}
                                    disabled={actionLoading === request._id}
                                >
                                    ✗ Reject
                                </button>
                            </div>

                            {showRejectModal === request._id && (
                                <div className="reject-modal">
                                    <div className="modal-content">
                                        <h4>Reject Application</h4>
                                        <textarea
                                            placeholder="Enter reason for rejection (optional)"
                                            value={rejectionReason[request._id] || ''}
                                            onChange={e =>
                                                setRejectionReason({ ...rejectionReason, [request._id]: e.target.value })
                                            }
                                            className="reason-input"
                                        />
                                        <div className="modal-actions">
                                            <button
                                                className="btn btn-confirm"
                                                onClick={() => handleReject(request._id)}
                                                disabled={actionLoading === request._id}
                                            >
                                                {actionLoading === request._id ? 'Processing...' : 'Confirm Rejection'}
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

export default RegistrationRequests;
