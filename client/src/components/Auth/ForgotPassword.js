import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ForgotPassword.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!email) {
            setError('Please enter your email address');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.post(
                `${API_BASE_URL}auth/forgot-password`,
                { email }
            );

            if (response.data.success) {
                setSuccess('✅ OTP sent to your email! Redirecting...');

                // Wait 2 seconds then redirect to OTP verification
                setTimeout(() => {
                    navigate('/verify-otp', { state: { email } });
                }, 2000);
            }
        } catch (err) {
            console.error('Error:', err);
            setError(
                err.response?.data?.message ||
                'Failed to send OTP. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-card">
                <div className="forgot-password-header">
                    <h1>🔐 Forgot Password?</h1>
                    <p>No worries, we'll help you recover it</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            className="form-input"
                        />
                        <small className="email-hint">
                            We'll send a 6-digit OTP to this email
                        </small>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <span className="alert-icon">❌</span>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            <span className="alert-icon">✅</span>
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="submit-btn"
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Sending OTP...
                            </>
                        ) : (
                            '📧 Send OTP'
                        )}
                    </button>
                </form>

                <div className="forgot-password-footer">
                    <p>
                        Remember your password?{' '}
                        <a href="/login" className="login-link">
                            Back to Login
                        </a>
                    </p>
                </div>

                <div className="security-info">
                    <h4>🔒 Security Information:</h4>
                    <ul>
                        <li>OTP is valid for 10 minutes only</li>
                        <li>Never share your OTP with anyone</li>
                        <li>We'll never ask for your password via email</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
