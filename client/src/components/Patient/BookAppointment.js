import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const timeSlots = [
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '01:00 PM - 02:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM'
];

const BookAppointment = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '', reason: '', consultationFee: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const loadDoctors = async () => {
            try {
                const res = await axios.get('doctors');
                setDoctors(res.data);
            } catch (err) {
                console.error('Unable to fetch doctors', err);
            }
        };
        loadDoctors();
    }, []);

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.doctorId || !form.date || !form.timeSlot) {
            setError('Please select doctor, date and time slot');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await axios.post('appointments', {
                doctorId: form.doctorId,
                date: form.date,
                timeSlot: form.timeSlot,
                reason: form.reason,
                consultationFee: form.consultationFee
            });
            setSuccess('Appointment booked successfully');
            setForm({ doctorId: '', date: '', timeSlot: '', reason: '', consultationFee: '' });
            setTimeout(() => navigate('/appointments'), 1500);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card">
                <h2 className="card-title">Book Appointment</h2>
                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}
                <form onSubmit={handleSubmit} className="form-row">
                    <div className="form-group">
                        <label>Doctor</label>
                        <select name="doctorId" value={form.doctorId} onChange={handleChange} className="form-control">
                            <option value="">-- select doctor --</option>
                            {doctors.map(doc => (
                                <option key={doc._id} value={doc._id}>{doc.name} ({doc.specialization})</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" name="date" value={form.date} onChange={handleChange} className="form-control" min={new Date().toISOString().split('T')[0]} />
                    </div>

                    <div className="form-group">
                        <label>Time Slot</label>
                        <select name="timeSlot" value={form.timeSlot} onChange={handleChange} className="form-control">
                            <option value="">-- select slot --</option>
                            {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Reason</label>
                        <input type="text" name="reason" value={form.reason} onChange={handleChange} className="form-control" />
                    </div>

                    <div className="form-group">
                        <label>Fee (optional)</label>
                        <input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange} className="form-control" />
                    </div>

                    <div className="form-group">
                        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Booking...' : 'Book'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BookAppointment;
