import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import VerifyOTP from './components/Auth/VerifyOTP';
import ResetPassword from './components/Auth/ResetPassword';
import PatientDashboard from './components/Patient/PatientDashboard';
import DoctorDashboard from './components/Doctor/DoctorDashboard';
import AdminDashboard from './components/Admin/AdminDashboard';
import ReceptionistDashboard from './components/Receptionist/ReceptionistDashboard';
import MedicalRecords from './components/Records/MedicalRecords';
import RecordDetail from './components/Records/RecordDetail';
import HealthCard from './components/Patient/HealthCard';
import AddRecord from './components/Doctor/AddRecord';
import PatientSearch from './components/Doctor/PatientSearch';
// appointment components
import BookAppointment from './components/Patient/BookAppointment';
import DoctorAppointments from './components/Doctor/DoctorAppointments';
import AllAppointments from './components/Admin/AllAppointments';

// billing / invoice components
import CreateInvoice from './components/Invoice/CreateInvoice';
import InvoiceList from './components/Invoice/InvoiceList';
import InvoiceDetail from './components/Invoice/InvoiceDetail';

// lab components
import CreateLabTest from './components/Lab/CreateLabTest';
import LabTestList from './components/Lab/LabTestList';
import LabTestDetail from './components/Lab/LabTestDetail';

// bed management components
import BedDashboard from './components/BedManagement/BedDashboard';

import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

// Main App Component
const AppContent = () => {
  const { user } = useAuth();

  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          <Route path="/forgot-password" element={!user ? <ForgotPassword /> : <Navigate to="/" />} />
          <Route path="/verify-otp" element={!user ? <VerifyOTP /> : <Navigate to="/" />} />
          <Route path="/reset-password" element={!user ? <ResetPassword /> : <Navigate to="/" />} />

          <Route path="/" element={
            <ProtectedRoute>
              {user?.role === 'patient' ? (
                <PatientDashboard />
              ) : user?.role === 'doctor' ? (
                <DoctorDashboard />
              ) : user?.role === 'admin' ? (
                <AdminDashboard />
              ) : user?.role === 'receptionist' ? (
                <ReceptionistDashboard />
              ) : null}
            </ProtectedRoute>
          } />

          <Route path="/records" element={
            <ProtectedRoute>
              <MedicalRecords />
            </ProtectedRoute>
          } />

          <Route path="/records/:id" element={
            <ProtectedRoute>
              <RecordDetail />
            </ProtectedRoute>
          } />

          <Route path="/health-card" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <HealthCard />
            </ProtectedRoute>
          } />

          <Route path="/add-record" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <AddRecord />
            </ProtectedRoute>
          } />

          <Route path="/patient-search" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PatientSearch />
            </ProtectedRoute>
          } />
          {/* appointment routes */}
          <Route path="/book-appointment" element={
            <ProtectedRoute allowedRoles={["patient", "receptionist"]}>
              <BookAppointment />
            </ProtectedRoute>
          } />

          <Route path="/appointments" element={
            <ProtectedRoute allowedRoles={["doctor", "admin", "receptionist"]}>
              <DoctorAppointments />
            </ProtectedRoute>
          } />

          <Route path="/admin/appointments" element={
            <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
              <AllAppointments />
            </ProtectedRoute>
          } />

          {/* invoice / billing routes */}
          <Route path="/invoices" element={
            <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin', 'receptionist']}>
              <InvoiceList />
            </ProtectedRoute>
          } />
          <Route path="/invoices/create" element={
            <ProtectedRoute allowedRoles={['doctor', 'admin', 'receptionist']}>
              <CreateInvoice />
            </ProtectedRoute>
          } />
          <Route path="/invoices/:id" element={
            <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin', 'receptionist']}>
              <InvoiceDetail />
            </ProtectedRoute>
          } />

          {/* lab routes */}
          <Route path="/labtests" element={
            <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin', 'receptionist']}>
              <LabTestList />
            </ProtectedRoute>
          } />
          <Route path="/labtests/create" element={
            <ProtectedRoute allowedRoles={['doctor', 'admin', 'receptionist']}>
              <CreateLabTest />
            </ProtectedRoute>
          } />
          <Route path="/labtests/:id" element={
            <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin', 'receptionist']}>
              <LabTestDetail />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/receptionist" element={
            <ProtectedRoute allowedRoles={['receptionist']}>
              <ReceptionistDashboard />
            </ProtectedRoute>
          } />

          {/* bed management routes */}
          <Route path="/beds" element={
            <ProtectedRoute allowedRoles={['admin', 'doctor', 'receptionist']}>
              <BedDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
