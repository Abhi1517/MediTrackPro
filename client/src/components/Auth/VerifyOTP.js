import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import './VerifyOTP.css';

const VerifyOTP = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [resendTimer, setResendTimer] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();

    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        // Get email from previous form or location state
        if (location.state?.email) {
            setEmail(location.state.email);
        }
    }, [location]);

    useEffect(() => {
        // Timer for resend OTP
        let interval;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    const handleOtpChange = (e) => {
        const value = e.target.value;
        // Only allow numbers and limit to 6 digits
        if (value === '' || (/^\d+$/.test(value) && value.length <= 6)) {
            setOtp(value);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!email) {
            setError('Email is required');
            return;
        }

        if (!otp || otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.post(
                `${API_BASE_URL}auth/verify-otp`,
                { email, otp }
            );

            if (response.data.success) {
                setSuccess('✅ OTP verified! Redirecting to reset password...');

                setTimeout(() => {
                    navigate('/reset-password', { state: { email, otp } });
                }, 2000);
            }
        } catch (err) {
            console.error('Error:', err);
            setError(
                err.response?.data?.message ||
                'Failed to verify OTP. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendTimer > 0) return;

        setError('');
        setSuccess('');

        try {
            setLoading(true);
            const response = await axios.post(
                `${API_BASE_URL}auth/forgot-password`,
                { email }
            );

            if (response.data.success) {
                setSuccess('✅ New OTP sent to your email!');
                setOtp('');
                setResendTimer(60); // 60 seconds before can resend again
            }
        } catch (err) {
            console.error('Error:', err);
            setError(err.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="verify-otp-container">
            <div className="verify-otp-card">
                <div className="verify-otp-header">
                    <h1>🔐 Verify OTP</h1>
                    <p>Enter the 6-digit code sent to your email</p>
                </div>

                <div className="email-display">
                    <p>
                        Email: <strong>{email}</strong>
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="otp">Enter OTP</label>
                        <input
                            type="text"
                            id="otp"
                            placeholder="000000"
                            value={otp}
                            onChange={handleOtpChange}
                            disabled={loading}
                            maxLength="6"
                            className="otp-input"
                            inputMode="numeric"
                        />
                        <small className="otp-hint">⏱️ OTP expires in 10 minutes</small>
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
                        disabled={loading || otp.length !== 6}
                        className="submit-btn"
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Verifying...
                            </>
                        ) : (
                            '✓ Verify OTP'
                        )}
                    </button>
                </form>

                <div className="resend-section">
                    <p>Didn't receive the OTP?</p>
                    <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resendTimer > 0 || loading}
                        className="resend-btn"
                    >
                        {resendTimer > 0
                            ? `Resend in ${resendTimer}s`
                            : '📧 Resend OTP'}
                    </button>
                </div>

                <div className="verify-otp-footer">
                    <p>
                        <a href="/forgot-password" className="back-link">
                            ← Change email
                        </a>
                    </p>
                </div>

                <div className="security-tips">
                    <h4>💡 Tips:</h4>
                    <ul>
                        <li>Check your spam folder if you can't find the email</li>
                        <li>OTP is case-sensitive (numbers only)</li>
                        <li>Never share your OTP with anyone</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default VerifyOTP;
