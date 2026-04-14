import React, { useEffect, useState } from 'react';
import './AdminDashboard.css';
import RegistrationRequests from './RegistrationRequests';
import PendingDoctors from './PendingDoctors';
import DoctorAnalytics from './DoctorAnalytics';
import AdminSummary from './AdminSummary';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('summary');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [token] = useState(localStorage.getItem('token'));

    useEffect(() => {

        if (!token) {
            setError('No authentication token found. Please login as admin.');
            setLoading(false);
        } else {
            setLoading(false);
        }
    }, [token]);

    if (!token) {
        return (
            <div className="admin-error">
                <h2>Access Denied</h2>
                <p>Please login as an admin to access this page.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-error">
                <h2>Error</h2>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1>Admin Panel</h1>
                <p>Review registrations, manage approvals, and monitor analytics</p>
            </div>

            <div className="admin-tabs">
                <button
                    className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
                    onClick={() => setActiveTab('summary')}
                >
                    <span className="tab-icon">📊</span>
                    Dashboard
                </button>
                <button
                    className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
                    onClick={() => setActiveTab('requests')}
                >
                    <span className="tab-icon">📋</span>
                    New Requests
                </button>
                <button
                    className={`tab-btn ${activeTab === 'doctors' ? 'active' : ''}`}
                    onClick={() => setActiveTab('doctors')}
                >
                    <span className="tab-icon">👨‍⚕️</span>
                    All Doctors
                </button>
                <button
                    className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                    onClick={() => setActiveTab('analytics')}
                >
                    <span className="tab-icon">📈</span>
                    Analytics
                </button>
            </div>

            <div className="admin-content">
                {loading ? (
                    <div className="loading">
                        <p>Loading...</p>
                    </div>
                ) : (
                    <>
                        {activeTab === 'summary' && <AdminSummary />}
                        {activeTab === 'requests' && <RegistrationRequests />}
                        {activeTab === 'doctors' && <PendingDoctors />}
                        {activeTab === 'analytics' && <DoctorAnalytics />}
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
