import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const DoctorAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = async () => {
        setLoading(true);
        try {
            const res = await axios.get('appointments/my');
            setAppointments(res.data);
        } catch (err) {
            console.error(err);
            setError('Unable to fetch appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`appointments/${id}/status`, { status });
            load();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h2>My Appointments</h2>
            {error && <div className="alert alert-error">{error}</div>}
            {appointments.length === 0 ? (
                <p>No appointments found.</p>
            ) : (
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Time Slot</th>
                                <th>Patient</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map(appt => (
                                <tr key={appt._id}>
                                    <td>{new Date(appt.date).toLocaleDateString()}</td>
                                    <td>{appt.timeSlot}</td>
                                    <td>{appt.patientId?.name}</td>
                                    <td>{appt.reason}</td>
                                    <td>{appt.status}</td>
                                    <td>
                                        {appt.status !== 'completed' && (
                                            <select
                                                value={appt.status}
                                                onChange={e => updateStatus(appt._id, e.target.value)}
                                            >
                                                <option value="pending">pending</option>
                                                <option value="confirmed">confirmed</option>
                                                <option value="completed">completed</option>
                                                <option value="cancelled">cancelled</option>
                                            </select>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DoctorAppointments;
