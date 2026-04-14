import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import './ResetPassword.css';

const ResetPassword = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    useEffect(() => {
        // Get email and OTP from previous form
        if (location.state?.email && location.state?.otp) {
            setEmail(location.state.email);
            setOtp(location.state.otp);
        } else {
            // Redirect back if accessed directly
            navigate('/forgot-password');
        }
    }, [location, navigate]);

    const validatePassword = (password) => {
        if (password.length < 6) {
            return 'Password must be at least 6 characters';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validate inputs
        if (!newPassword || !confirmPassword) {
            setError('Please fill in all fields');
            return;
        }

        const passwordError = validatePassword(newPassword);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.post(
                `${API_BASE_URL}auth/reset-password`,
                {
                    email,
                    otp,
                    newPassword,
                    confirmPassword
                }
            );

            if (response.data.success) {
                setSuccess('✅ Password reset successfully! Redirecting to login...');

                // Clear form
                setNewPassword('');
                setConfirmPassword('');

                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }
        } catch (err) {
            console.error('Error:', err);
            setError(
                err.response?.data?.message ||
                'Failed to reset password. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const passwordStrength = (password) => {
        if (!password) return null;

        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        if (strength <= 1) return { level: 'Weak', color: '#e74c3c' };
        if (strength <= 2) return { level: 'Fair', color: '#f39c12' };
        if (strength <= 3) return { level: 'Good', color: '#3498db' };
        if (strength <= 4) return { level: 'Strong', color: '#27ae60' };
        return { level: 'Very Strong', color: '#16a085' };
    };

    const strength = passwordStrength(newPassword);

    return (
        <div className="reset-password-container">
            <div className="reset-password-card">
                <div className="reset-password-header">
                    <h1>🔑 Create New Password</h1>
                    <p>Your old password will be replaced</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* New Password Field */}
                    <div className="form-group">
                        <label htmlFor="newPassword">New Password</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="newPassword"
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                disabled={loading}
                                className="form-input"
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading}
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                        {strength && newPassword && (
                            <div className="password-strength">
                                <div
                                    className="strength-bar"
                                    style={{ backgroundColor: strength.color }}
                                ></div>
                                <span
                                    className="strength-text"
                                    style={{ color: strength.color }}
                                >
                                    Strength: {strength.level}
                                </span>
                            </div>
                        )}
                        <small className="password-hint">
                            ✓ At least 6 characters required
                        </small>
                    </div>

                    {/* Confirm Password Field */}
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                id="confirmPassword"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={loading}
                                className="form-input"
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                disabled={loading}
                            >
                                {showConfirmPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                        {confirmPassword && newPassword === confirmPassword && (
                            <small className="password-match">✅ Passwords match</small>
                        )}
                        {confirmPassword && newPassword !== confirmPassword && (
                            <small className="password-mismatch">❌ Passwords don't match</small>
                        )}
                    </div>

                    {/* Alerts */}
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

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !newPassword ||
                            !confirmPassword ||
                            newPassword !== confirmPassword
                        }
                        className="submit-btn"
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Resetting...
                            </>
                        ) : (
                            '🔒 Reset Password'
                        )}
                    </button>
                </form>

                <div className="password-requirements">
                    <h4>Password Requirements:</h4>
                    <ul>
                        <li className={newPassword.length >= 6 ? 'met' : ''}>
                            {newPassword.length >= 6 ? '✓' : '○'} At least 6 characters
                        </li>
                        <li className={/[A-Z]/.test(newPassword) ? 'met' : ''}>
                            {/[A-Z]/.test(newPassword) ? '✓' : '○'} One uppercase letter
                        </li>
                        <li className={/[0-9]/.test(newPassword) ? 'met' : ''}>
                            {/[0-9]/.test(newPassword) ? '✓' : '○'} One number
                        </li>
                    </ul>
                </div>

                <div className="reset-password-footer">
                    <p>
                        <a href="/login" className="login-link">
                            Back to Login
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
