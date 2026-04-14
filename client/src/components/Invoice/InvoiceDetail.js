import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const InvoiceDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();

    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    /* =========================================
       LOAD DATA + RAZORPAY SCRIPT
    ========================================= */
    useEffect(() => {
        fetchInvoice();

        // load Razorpay only once
        if (!window.Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    /* =========================================
       FETCH INVOICE
    ========================================= */
    const fetchInvoice = async () => {
        try {
            setLoading(true);
            const res = await api.get(`invoices/single/${id}`);
            setInvoice(res.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load invoice');
        } finally {
            setLoading(false);
        }
    };

    /* =========================================
       RAZORPAY PAYMENT
    ========================================= */
    const handlePayment = async () => {
        try {
            const { data } = await api.post(`invoices/${invoice._id}/create-order`);

            const options = {
                key: data.key,
                amount: data.amount,
                currency: data.currency,
                name: 'Meditrack Billing',
                description: `Invoice ${invoice._id}`,
                order_id: data.orderId,

                prefill: {
                    name: user?.name,
                    email: user?.email
                },

                handler: async (response) => {
                    try {
                        await api.post(`invoices/${invoice._id}/verify-payment`, {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });

                        setSuccess('Payment successful');
                        fetchInvoice(); // refresh UI

                    } catch (err) {
                        console.error(err);
                        setError('Payment verification failed');
                    }
                },

                theme: {
                    color: '#3399cc'
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (err) {
            console.error(err);
            setError('Payment failed');
        }
    };

    /* =========================================
       DOWNLOAD PDF
    ========================================= */
    const handleDownloadPDF = async () => {
        try {
            const response = await api.get(`invoices/${invoice._id}/pdf`, {
                responseType: 'blob'
            });

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `invoice-${invoice._id}.pdf`;

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);

            setSuccess('PDF downloaded');

        } catch (err) {
            console.error(err);
            setError('Failed to download PDF');
        }
    };

    /* =========================================
       RENDER
    ========================================= */
    if (loading) return <p>Loading...</p>;
    if (error) return <div className="alert alert-error">{error}</div>;
    if (!invoice) return null;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h2>Invoice Details</h2>

                {success && <div className="alert alert-success">{success}</div>}

                <p><strong>ID:</strong> {invoice._id}</p>
                <p><strong>Patient:</strong> {invoice.patientId?.name || 'N/A'}</p>
                <p><strong>Date:</strong> {new Date(invoice.createdAt).toLocaleDateString()}</p>

                <table className="table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Type</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items.map((item, i) => (
                            <tr key={i}>
                                <td>{item.name}</td>
                                <td>{item.type}</td>
                                <td>₹{item.amount.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <p><strong>Subtotal:</strong> ₹{invoice.subtotal.toFixed(2)}</p>
                <p><strong>Tax:</strong> ₹{invoice.tax.toFixed(2)}</p>
                <p><strong>Total:</strong> ₹{invoice.totalAmount.toFixed(2)}</p>
                <p><strong>Status:</strong> {invoice.paymentStatus}</p>

                {/* PATIENT PAYMENT */}
                {invoice.paymentStatus !== 'paid' && user.role === 'patient' && (
                    <button className="btn btn-primary" onClick={handlePayment}>
                        Pay Now
                    </button>
                )}

                {/* STAFF UPDATE */}
                {invoice.paymentStatus !== 'paid' && ['doctor', 'admin', 'receptionist'].includes(user.role) && (
                    <div style={{ marginTop: '1rem' }}>
                        <h4>Update Payment</h4>

                        <select
                            value={invoice.paymentStatus}
                            onChange={e => setInvoice({ ...invoice, paymentStatus: e.target.value })}
                        >
                            <option value="unpaid">Unpaid</option>
                            <option value="partial">Partial</option>
                            <option value="paid">Paid</option>
                        </select>

                        <select
                            value={invoice.paymentMethod}
                            onChange={e => setInvoice({ ...invoice, paymentMethod: e.target.value })}
                        >
                            <option value="cash">Cash</option>
                            <option value="card">Card</option>
                            <option value="online">Online</option>
                        </select>

                        <button
                            className="btn btn-secondary"
                            onClick={async () => {
                                try {
                                    const res = await api.put(`invoices/${invoice._id}/pay`, {
                                        paymentStatus: invoice.paymentStatus,
                                        paymentMethod: invoice.paymentMethod
                                    });
                                    setInvoice(res.data);
                                    setSuccess('Updated successfully');
                                } catch (err) {
                                    setError('Update failed');
                                }
                            }}
                        >
                            Save
                        </button>
                    </div>
                )}

                {/* PDF DOWNLOAD */}
                <button className="btn btn-secondary" onClick={handleDownloadPDF}>
                    Download PDF
                </button>
            </div>
        </div>
    );
};

export default InvoiceDetail;