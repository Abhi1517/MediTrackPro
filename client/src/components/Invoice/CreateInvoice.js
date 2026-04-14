import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        patientId: '',
        appointmentId: '',
        items: [{ name: '', type: 'consultation', amount: 0 }],
        subtotal: 0,
        tax: 0,
        totalAmount: 0
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async () => {
        try {
            const res = await axios.get('patients');
            setPatients(res.data);
        } catch (err) {
            console.error('Failed to load patients', err);
        }
    };

    const searchPatients = async (q) => {
        if (q.length < 2) {
            loadPatients();
            return;
        }
        try {
            const res = await axios.get(`patients/search/${q}`);
            setPatients(res.data);
        } catch (err) {
            console.error('Patient search failed', err);
        }
    };

    const calculateTotals = (items, tax) => {
        const subtotal = items.reduce((sum, it) => sum + Number(it.amount || 0), 0);
        const total = subtotal + Number(tax || 0);
        return { subtotal, totalAmount: total };
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };
            if (name === 'tax' || name === 'items') {
                const { subtotal, totalAmount } = calculateTotals(updated.items, updated.tax);
                updated.subtotal = subtotal;
                updated.totalAmount = totalAmount;
            }
            return updated;
        });
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...formData.items];
        updatedItems[index][field] = value;
        const { subtotal, totalAmount } = calculateTotals(updatedItems, formData.tax);
        setFormData({ ...formData, items: updatedItems, subtotal, totalAmount });
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { name: '', type: 'other', amount: 0 }]
        }));
    };

    const removeItem = (idx) => {
        const items = formData.items.filter((_, i) => i !== idx);
        const { subtotal, totalAmount } = calculateTotals(items, formData.tax);
        setFormData({ ...formData, items, subtotal, totalAmount });
    };

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        searchPatients(val);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const body = { ...formData };

            // Convert empty appointmentId to null for optional field
            if (!body.appointmentId || body.appointmentId === '') {
                body.appointmentId = null;
            }

            const res = await axios.post('invoices', body);
            setSuccess('Invoice created successfully');
            setTimeout(() => navigate(`/invoices/${res.data._id}`), 1500);
        } catch (err) {
            console.error(err);
            // Display backend error messages
            if (err.response?.status === 403) {
                setError('You are not authorized to create invoices. Only doctors, admin or receptionists may perform this action.');
            } else if (err.response?.status === 400) {
                // Handle validation errors from backend
                const backendMsg = err.response?.data?.message;
                const details = err.response?.data?.errors;
                if (details && Array.isArray(details)) {
                    setError(`${backendMsg}: ${details.map(d => d.message || d).join(', ')}`);
                } else {
                    setError(backendMsg || 'Validation error');
                }
            } else {
                setError(err.response?.data?.message || 'Failed to create invoice');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create Invoice</h2>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Search Patient</label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={handleSearchChange}
                            className="form-control"
                            placeholder="Search by name or patient ID..."
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Select Patient *</label>
                        <select
                            name="patientId"
                            value={formData.patientId}
                            onChange={handleChange}
                            className="form-control"
                            required
                        >
                            <option value="">Choose a patient...</option>
                            {patients.map(p => (
                                <option key={p._id} value={p._id}>
                                    {p.name} - {p.patientId}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Appointment ID (optional)</label>
                        <input
                            type="text"
                            name="appointmentId"
                            value={formData.appointmentId}
                            onChange={handleChange}
                            className="form-control"
                            placeholder="Link to appointment if any"
                        />
                    </div>

                    <hr />

                    <h3>Items</h3>
                    {formData.items.map((item, idx) => (
                        <div key={idx} className="form-row" style={{ alignItems: 'center' }}>
                            <div className="form-group" style={{ flex: 3 }}>
                                <input
                                    type="text"
                                    placeholder="Description"
                                    className="form-control"
                                    value={item.name}
                                    onChange={e => handleItemChange(idx, 'name', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ flex: 1, marginLeft: '0.5rem' }}>
                                <select
                                    className="form-control"
                                    value={item.type}
                                    onChange={e => handleItemChange(idx, 'type', e.target.value)}
                                >
                                    <option value="consultation">Consultation</option>
                                    <option value="test">Test</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: 1, marginLeft: '0.5rem' }}>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={item.amount}
                                    onChange={e => handleItemChange(idx, 'amount', e.target.value)}
                                    required
                                />
                            </div>
                            <div style={{ marginLeft: '0.5rem' }}>
                                {idx > 0 && (
                                    <button type="button" className="btn btn-sm btn-error" onClick={() => removeItem(idx)}>
                                        &times;
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    <button type="button" className="btn btn-secondary btn-sm" onClick={addItem} style={{ marginTop: '0.5rem' }}>
                        + Add Item
                    </button>

                    <hr />

                    <div className="form-group">
                        <label className="form-label">Tax (₹)</label>
                        <input
                            type="number"
                            name="tax"
                            value={formData.tax}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    <div className="form-group">
                        <strong>Subtotal: ₹{formData.subtotal.toFixed(2)}</strong>
                    </div>
                    <div className="form-group">
                        <strong>Total: ₹{formData.totalAmount.toFixed(2)}</strong>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Creating...' : 'Create Invoice'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateInvoice;
