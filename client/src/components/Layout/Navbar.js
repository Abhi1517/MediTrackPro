/**
 * Enhanced Professional Navbar Component
 * Top navigation bar with profile, notifications, and logout
 */
import React, { useState } from 'react';
import { useNavigate, useLocation, NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiMenu,
  FiBell,
  FiUser,
  FiLogOut,
  FiSettings,
  FiChevronDown,
} from 'react-icons/fi';

const Navbar = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/login');
    setShowLogoutModal(false);
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const isActive = (path) => location.pathname === path;

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            Meditrack
          </Link>

          <ul className="navbar-nav">
            <li>
              <Link
                to="/"
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
              >
                Dashboard
              </Link>
            </li>

            <li>
              <Link
                to="/records"
                className={`nav-link ${isActive('/records') ? 'active' : ''}`}
              >
                Medical Records
              </Link>
            </li>

            {user.role === 'patient' && (
              <>
                <li>
                  <Link
                    to="/health-card"
                    className={`nav-link ${isActive('/health-card') ? 'active' : ''}`}
                  >
                    E-Card
                  </Link>
                </li>
                <li>
                  <Link
                    to="/book-appointment"
                    className={`nav-link ${isActive('/book-appointment') ? 'active' : ''}`}
                  >
                    Book Appointment
                  </Link>
                </li>
                <li>
                  <Link
                    to="/appointments"
                    className={`nav-link ${isActive('/appointments') ? 'active' : ''}`}
                  >
                    My Appointments
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices"
                    className={`nav-link ${isActive('/invoices') ? 'active' : ''}`}
                  >
                    My Invoices
                  </Link>
                </li>
              </>
            )}

            {user.role === 'doctor' && (
              <>
                <li>
                  <Link
                    to="/add-record"
                    className={`nav-link ${isActive('/add-record') ? 'active' : ''}`}
                  >
                    Add Record
                  </Link>
                </li>
                <li>
                  <Link
                    to="/appointments"
                    className={`nav-link ${isActive('/appointments') ? 'active' : ''}`}
                  >
                    My Appointments
                  </Link>
                </li>
                <li>
                  <Link
                    to="/patient-search"
                    className={`nav-link ${isActive('/patient-search') ? 'active' : ''}`}
                  >
                    Patient Search
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices"
                    className={`nav-link ${isActive('/invoices') ? 'active' : ''}`}
                  >
                    Invoices
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices/create"
                    className={`nav-link ${isActive('/invoices/create') ? 'active' : ''}`}
                  >
                    Create Invoice
                  </Link>
                </li>
                <li>
                  <Link
                    to="/labtests"
                    className={`nav-link ${isActive('/labtests') ? 'active' : ''}`}
                  >
                    Lab Tests
                  </Link>
                </li>
                <li>
                  <Link
                    to="/beds"
                    className={`nav-link ${isActive('/beds') ? 'active' : ''}`}
                  >
                    Bed Management
                  </Link>
                </li>
              </>
            )}

            {user.role === 'admin' && (
              <>
                <li>
                  <Link
                    to="/admin"
                    className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
                  >
                    Admin Panel
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/appointments"
                    className={`nav-link ${isActive('/admin/appointments') ? 'active' : ''}`}
                  >
                    All Appointments
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices"
                    className={`nav-link ${isActive('/invoices') ? 'active' : ''}`}
                  >
                    Invoices
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices/create"
                    className={`nav-link ${isActive('/invoices/create') ? 'active' : ''}`}
                  >
                    Create Invoice
                  </Link>
                </li>
                <li>
                  <Link
                    to="/labtests"
                    className={`nav-link ${isActive('/labtests') ? 'active' : ''}`}
                  >
                    Lab Tests
                  </Link>
                </li>
                <li>
                  <Link
                    to="/beds"
                    className={`nav-link ${isActive('/beds') ? 'active' : ''}`}
                  >
                    Bed Management
                  </Link>
                </li>
              </>
            )}

            {user.role === 'receptionist' && (
              <>
                <li>
                  <Link
                    to="/receptionist"
                    className={`nav-link ${isActive('/receptionist') ? 'active' : ''}`}
                  >
                    Front Desk
                  </Link>
                </li>
                <li>
                  <Link
                    to="/book-appointment"
                    className={`nav-link ${isActive('/book-appointment') ? 'active' : ''}`}
                  >
                    Book Appointment
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/appointments"
                    className={`nav-link ${isActive('/admin/appointments') ? 'active' : ''}`}
                  >
                    All Appointments
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices"
                    className={`nav-link ${isActive('/invoices') ? 'active' : ''}`}
                  >
                    Invoices
                  </Link>
                </li>
                <li>
                  <Link
                    to="/invoices/create"
                    className={`nav-link ${isActive('/invoices/create') ? 'active' : ''}`}
                  >
                    Create Invoice
                  </Link>
                </li>
                <li>
                  <Link
                    to="/labtests"
                    className={`nav-link ${isActive('/labtests') ? 'active' : ''}`}
                  >
                    Lab Tests
                  </Link>
                </li>
                <li>
                  <Link
                    to="/labtests/create"
                    className={`nav-link ${isActive('/labtests/create') ? 'active' : ''}`}
                  >
                    Order Test
                  </Link>
                </li>
              </>
            )}

            <li>
              <span className="nav-link">
                Welcome, {user.name} ({user.role})
              </span>
            </li>

            <li>
              <button
                onClick={handleLogout}
                className="nav-link"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'white'
                }}
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            textAlign: 'center',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
          }}>
            <h3 style={{
              marginBottom: '20px',
              color: '#333',
              fontSize: '1.2rem'
            }}>
              Confirm Logout
            </h3>
            <p style={{
              marginBottom: '25px',
              color: '#666',
              fontSize: '1rem'
            }}>
              Do you really want to logout?
            </p>
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center'
            }}>
              <button
                onClick={cancelLogout}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  minWidth: '80px',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#5a6268'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#6c757d'}
              >
                No
              </button>
              <button
                onClick={confirmLogout}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  minWidth: '80px',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#c82333'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#dc3545'}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;