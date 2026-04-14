import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const InvoiceList = () => {
    const { user } = useAuth();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedPatient, setSelectedPatient] = useState('');
    const [patientQuery, setPatientQuery] = useState('');
    const [patientResults, setPatientResults] = useState([]);

    const loadInvoices = async () => {
        setLoading(true);
        setError('');
        try {
            console.log('📄 Fetching invoices...');

            // ✅ CORRECT ENDPOINT: invoices (no URL parameters)
            const params = {};
            if (statusFilter) {
                params.status = statusFilter;
            }

            const res = await api.get('invoices', { params });
            console.log('📄 Invoices loaded:', res.data.length, 'invoices');

            setInvoices(res.data);
        } catch (err) {
            console.error('❌ Failed to fetch invoices:', err);
            const errorMessage = err.response?.data?.message || 'Failed to fetch invoices';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const searchPatients = async (q) => {
        setPatientQuery(q);
        if (q.length < 2) {
            setPatientResults([]);
            return;
        }
        try {
            console.log('🔍 Searching patients:', q);
            const res = await api.get(`patients/search/${q}`);
            setPatientResults(res.data);
            console.log('🔍 Found patients:', res.data.length);
        } catch (err) {
            console.error('❌ Patient search error:', err);
            setPatientResults([]);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, [statusFilter]); // ✅ Only reload when status filter changes

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card" style={{ margin: '0 auto', maxWidth: '900px' }}>
                <h2 style={{ marginBottom: '1.5rem' }}>Invoices</h2>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                    {(user.role !== 'patient') && (
                        <div className="form-group" style={{ maxWidth: '300px', position: 'relative' }}>
                            <label className="form-label">Search Patient</label>
                            <input
                                type="text"
                                className="form-control"
                                value={patientQuery}
                                onChange={e => {
                                    searchPatients(e.target.value);
                                }}
                                placeholder="name or patient ID"
                            />
                            {patientQuery && (
                                <span
                                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
                                    onClick={() => {
                                        setPatientQuery('');
                                        setSelectedPatient('');
                                        setPatientResults([]);
                                        loadInvoices();
                                    }}
                                >
                                    &times;
                                </span>
                            )}
                            {patientResults.length > 0 && (
                                <ul className="dropdown-menu" style={{ display: 'block', position: 'absolute', zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}>
                                    {patientResults.map(p => (
                                        <li key={p._id} style={{ padding: '5px', cursor: 'pointer' }} onClick={() => { setSelectedPatient(p._id); setPatientResults([]); setPatientQuery(p.name); }}>
                                            {p.name} ({p.patientId})
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                    <div className="form-group" style={{ maxWidth: '200px' }}>
                        <label className="form-label">Filter by status</label>
                        <select
                            className="form-control"
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="">All</option>
                            <option value="paid">Paid</option>
                            <option value="unpaid">Unpaid</option>
                        </select>
                    </div>
                    {(user.role === 'doctor' || user.role === 'admin' || user.role === 'receptionist') && (
                        <Link to="/invoices/create" className="btn btn-primary">
                            + New Invoice
                        </Link>
                    )}
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {loading ? (
                    <p>Loading...</p>
                ) : invoices.length === 0 ? (
                    <p>No invoices found.</p>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                {user.role !== 'patient' && <th>Patient</th>}
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map(inv => (
                                <tr key={inv._id}>
                                    <td>{inv._id}</td>
                                    {user.role !== 'patient' && <td>{inv.patientId?.name || 'N/A'}</td>}
                                    <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
                                    <td>₹{inv.totalAmount.toFixed(2)}</td>
                                    <td>{inv.paymentStatus}</td>
                                    <td>
                                        <Link to={`/invoices/${inv._id}`} className="btn btn-sm btn-primary">
                                            View
                                        </Link>
                                        &nbsp;
                                        <a
                                            href={`invoices/${inv._id}/pdf`}
                                            className="btn btn-sm btn-secondary"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            PDF
                                        </a>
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

export default InvoiceList;
