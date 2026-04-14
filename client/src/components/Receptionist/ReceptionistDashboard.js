import React from 'react';
import { useNavigate } from 'react-router-dom';

const ReceptionistDashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Front Desk</h1>
                    <p className="dashboard-subtitle">Manage appointments, billing and lab work</p>
                </div>

                <div className="dashboard-grid">
                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/book-appointment')}
                    >
                        <div className="card-icon add">📅</div>
                        <h3 className="card-title">Book Appointment</h3>
                        <p className="card-description">
                            Schedule a new appointment for a patient
                        </p>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/admin/appointments')}
                    >
                        <div className="card-icon patients">🗂️</div>
                        <h3 className="card-title">All Appointments</h3>
                        <p className="card-description">
                            View or modify any appointment in the system
                        </p>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/invoices')}
                    >
                        <div className="card-icon patients">💰</div>
                        <h3 className="card-title">Invoices</h3>
                        <p className="card-description">
                            View existing invoices
                        </p>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/invoices/create')}
                    >
                        <div className="card-icon add">➕</div>
                        <h3 className="card-title">Create Invoice</h3>
                        <p className="card-description">
                            Generate a new bill for a patient
                        </p>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/labtests')}
                    >
                        <div className="card-icon records">🧪</div>
                        <h3 className="card-title">Lab Tests</h3>
                        <p className="card-description">
                            Review lab work ordered by doctors
                        </p>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate('/labtests/create')}
                    >
                        <div className="card-icon add">➕</div>
                        <h3 className="card-title">Order Lab Test</h3>
                        <p className="card-description">
                            Request a new test for a patient
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceptionistDashboard;
