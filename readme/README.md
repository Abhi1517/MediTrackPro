# 🏥 Meditrack Hospital Management System

<div align="center">

[![Status](https://img.shields.io/badge/Status-Active-green.svg)](https://github.com)
[![Node.js](https://img.shields.io/badge/Node.js-v14%2B-brightgreen.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green.svg)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-18.x-61dafb.svg)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)]()

**A comprehensive MERN stack hospital management system with multi-role support, appointment booking, medical records, bed management, and integrated payment processing.**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [API Reference](#-api-reference) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Features](#-features)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Prerequisites](#-prerequisites)
6. [Installation & Setup](#-installation--setup)
7. [Running the Application](#-running-the-application)
8. [Environment Configuration](#-environment-configuration)
9. [Backend Architecture](#-backend-architecture)
10. [Frontend Structure](#-frontend-structure)
11. [API Reference](#-api-reference)
12. [Authentication & Authorization](#-authentication--authorization)
13. [Payment Integration](#-payment-integration-razorpay)
14. [Database Models](#-database-models)
15. [Testing](#-testing)
16. [Troubleshooting](#-troubleshooting)
17. [Deployment](#-deployment)
18. [Contributing](#-contributing)
19. [Support](#-support)

---

## 🎯 Project Overview

**Meditrack** is a sophisticated MERN (MongoDB, Express, React, Node.js) hospital management platform designed to streamline hospital operations through a comprehensive digital solution. The system supports multiple user roles with specialized dashboards and functionalities.

### Key Capabilities:

- 👥 **Multi-Role System**: Patient, Doctor, Receptionist, Admin roles with role-based access control
- 📅 **Appointment Management**: Schedule, reschedule, and track appointments
- 📋 **Medical Records**: Secure storage and retrieval of patient medical history
- 🏥 **Bed Management**: Ward and bed allocation with real-time occupancy tracking
- 💳 **Integrated Payments**: Razorpay integration for secure online transactions
- 📄 **Invoice Management**: Automated invoice generation and PDF downloads
- 🔐 **Security**: JWT-based authentication, audit logging, and data protection
- 📊 **Analytics Dashboard**: Real-time insights and hospital statistics

---

## ✨ Features

### 🔐 Authentication & Authorization

- User registration with role assignment (Patient, Doctor, Receptionist, Admin)
- JWT token-based authentication with refresh token support
- Password reset functionality via email
- Role-based access control (RBAC) across all features
- Audit logging for security tracking

### 👨‍⚕️ Multi-Role Dashboards

| Role             | Key Features                                                                          |
| ---------------- | ------------------------------------------------------------------------------------- |
| **Patient**      | View own appointments, medical records, lab tests, invoices, and health card          |
| **Doctor**       | Manage appointments, create medical records, request lab tests, view patient profiles |
| **Receptionist** | Manage appointments, process invoices, create lab test requests                       |
| **Admin**        | User management, system settings, analytics, audit logs                               |

### 📅 Appointment Management

- Book appointments with specific doctors
- View appointment history with status tracking
- Reschedule existing appointments
- Cancel appointments with reason tracking
- Doctor availability checking

### 📋 Medical Records

- Create and store comprehensive medical records
- Attach medical images and documents
- Populate with diagnosis, treatment, and medications
- Easy retrieval and sharing capabilities
- PDF export options

### 🏥 Advanced Bed Management

- Dynamic ward management with multiple bed types
- Real-time bed allocation and deallocation
- Patient assignment tracking
- Occupancy statistics and analytics
- Bed status transitions (Available → Occupied → Cleaning → Available)
- Automatic discharge and cleaning workflow

### 💳 Invoice & Payment Processing

- Automated invoice generation for services
- Tax calculation and itemized billing
- Razorpay payment gateway integration
- Order creation and signature verification
- Payment status tracking
- PDF invoice downloads
- Payment history tracking

### 🧪 Lab Tests Management

- Create lab test requests
- Upload test results and documents
- Track lab test status
- View test history with patient/doctor details

### 📊 Hospital Analytics

- Real-time bed occupancy statistics
- Ward-wise patient distribution
- Revenue tracking and reports
- Appointment analytics
- User activity monitoring

---

## 🛠 Tech Stack

### Backend

- **Runtime**: Node.js (v14+)
- **Framework**: Express.js (REST API)
- **Database**: MongoDB with Mongoose ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Payment Gateway**: Razorpay
- **Validation**: Express-validator
- **Security**:
  - Helmet (HTTP headers)
  - CORS (Cross-origin requests)
  - Rate limiting
  - Input sanitization
- **File Handling**: Multer
- **Email Service**: Nodemailer
- **PDF Generation**: PDFKit
- **Testing**: Jest + Supertest

### Frontend

- **Framework**: React 18.x
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: Context API + localStorage
- **UI Components**: Custom + Tailwind
- **Build Tool**: Create React App

### DevOps & Deployment

- Git and GitHub for version control
- MongoDB Atlas for cloud database
- Environment-based configuration
- Automated testing pipeline

---

## 📁 Project Structure

```
patient_recied_management/
│
├── 📄 server.js                           # Express server entry point
├── 📦 package.json                        # Backend dependencies
├── 📝 .env                                # Environment variables (not in repo)
├── 📝 .env.example                        # Example environment file
│
├── 📂 config/                             # Configuration files
│   ├── db.js                              # MongoDB connection
│   └── razorpay.js                        # Razorpay SDK instance
│
├── 📂 models/                             # Mongoose schemas
│   ├── User.js                            # User schema (patient, doctor, etc.)
│   ├── Appointment.js                     # Appointment schema
│   ├── Invoice.js                         # Invoice schema
│   ├── MedicalRecord.js                   # Medical records schema
│   ├── LabTest.js                         # Lab test schema
│   ├── Ward.js                            # Hospital ward schema
│   ├── Bed.js                             # Hospital bed schema
│   ├── AuditLog.js                        # Audit logging schema
│   └── OTP.js                             # One-time password schema
│
├── 📂 routes/                             # API routes
│   ├── auth.js                            # Authentication endpoints
│   ├── appointments.js                    # Appointment CRUD
│   ├── invoices.js                        # Invoice management
│   ├── records.js                         # Medical records
│   ├── payments.js                        # Payment processing
│   ├── beds.js                            # Bed management
│   ├── wards.js                           # Ward management
│   ├── patients.js                        # Patient data endpoints
│   ├── doctors.js                         # Doctor data endpoints
│   ├── labtests.js                        # Lab test endpoints
│   ├── admin.js                           # Admin operations
│   └── dev.js                             # Development utilities
│
├── 📂 controllers/                        # Business logic
│   ├── bedController.js                   # Bed management logic
│   ├── wardController.js                  # Ward management logic
│   ├── adminController.js                 # Admin operations
│   ├── otpController.js                   # OTP generation
│   └── ...
│
├── 📂 middleware/                         # Express middleware
│   ├── auth.js                            # JWT authentication
│   ├── auditLog.js                        # Request logging
│   ├── errorHandler.js                    # Error handling
│   └── ...
│
├── 📂 services/                           # Business services
│   ├── bedService.js                      # Bed operations
│   ├── wardService.js                     # Ward operations
│   ├── emailService.js                    # Email notifications
│   └── ...
│
├── 📂 utils/                              # Utility functions
│   ├── pdfGenerator.js                    # PDF generation
│   ├── validators.js                      # Input validation
│   └── ...
│
├── 📂 uploads/                            # File uploads storage
│   └── medical-images/                    # Medical document storage
│
├── 📂 tests/                              # Test files
│   ├── setup.js                           # Test configuration
│   ├── auth.test.js                       # Auth tests
│   ├── appointments.test.js               # Appointment tests
│   ├── integration.test.js                # Integration tests
│   └── ...
│
├── 📂 client/                             # React frontend
│   ├── 📦 package.json                    # Frontend dependencies
│   ├── 📝 .env                            # Frontend config
│   ├── 📂 public/
│   │   ├── index.html                     # HTML entry point
│   │   └── manifest.json                  # PWA manifest
│   │
│   └── 📂 src/
│       ├── App.js                         # Main App component
│       ├── index.js                       # React entry point
│       ├── App.css                        # Global styles
│       │
│       ├── 📂 components/                 # React components
│       │   ├── 📂 Auth/
│       │   │   ├── Login.js
│       │   │   └── Register.js
│       │   ├── 📂 Patient/
│       │   │   ├── PatientDashboard.js
│       │   │   ├── HealthCard.js
│       │   │   └── PatientSearch.js
│       │   ├── 📂 Doctor/
│       │   │   ├── DoctorDashboard.js
│       │   │   └── AddRecord.js
│       │   ├── 📂 Records/
│       │   │   ├── MedicalRecords.js
│       │   │   └── RecordDetail.js
│       │   ├── 📂 BedManagement/
│       │   │   ├── BedDashboard.js
│       │   │   ├── BedCard.js
│       │   │   └── PatientAssignmentModal.js
│       │   ├── 📂 Invoice/
│       │   │   ├── InvoiceList.js
│       │   │   └── InvoiceDetail.js
│       │   ├── 📂 Layout/
│       │   │   ├── Navbar.js
│       │   │   └── Sidebar.js
│       │   └── ...
│       │
│       ├── 📂 context/                   # Context API
│       │   └── AuthContext.js            # Global auth state
│       │
│       ├── 📂 utils/                     # Utility functions
│       │   ├── api.js                    # Axios instance
│       │   ├── pdfGenerator.js           # PDF utilities
│       │   └── formatters.js             # Data formatters
│       │
│       └── 📂 styles/                    # CSS modules
│           └── ...
│
├── 📄 README.md                           # This file
├── 📄 QUICK_REFERENCE.md                  # Command cheat sheet
├── 📄 TESTING.md                          # Testing documentation
├── 📄 DEPLOYMENT_CHECKLIST.md             # Production deployment
├── 📄 AUDIT_REPORT.md                     # Security audit report
└── 📄 TEST_REPORT.md                      # Test results summary
```

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v14 or higher ([Download](https://nodejs.org/))
- **npm** v6+ (comes with Node.js)
- **MongoDB** Atlas account ([Sign up](https://www.mongodb.com/cloud/atlas))
- **Git** for version control ([Download](https://git-scm.com/))
- **Razorpay** account for payment processing ([Sign up](https://razorpay.com/))

**Optional but recommended:**

- VSCode or your preferred code editor
- Postman for API testing
- Chrome/Firefox for frontend testing

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/patient-record-management.git
cd patient_recied_management
```

### Step 2: Backend Setup

```bash
# Install backend dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# (See Environment Configuration section below)
```

### Step 3: Frontend Setup

```bash
# Navigate to client directory
cd client

# Install frontend dependencies
npm install

# Copy frontend environment file
cp .env.example .env

# Return to root directory
cd ..
```

### Step 4: Database Seeding (Optional)

```bash
# Seed initial data (wards, beds, test users)
node seed_beds.js

# Create admin user
node create-admin.js
```

---

## 🏃 Running the Application

### Development Mode

#### Option 1: Run Both Servers Concurrently

```bash
# From project root - requires concurrently if installed
npm run dev
```

#### Option 2: Run Servers Separately (Recommended for development)

**Terminal 1 - Backend Server:**

```bash
npm run server
# or
nodemon server.js
```

**Terminal 2 - Frontend Server:**

```bash
cd client
npm start
```

**Access the Application:**

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs (if Swagger enabled)

### Production Mode

```bash
# Build frontend
cd client
npm run build
cd ..

# Start backend in production
NODE_ENV=production npm start
```

---

## ⚙️ Environment Configuration

### Backend Environment Variables (`.env`)

```ini
# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb+srv://username:password@cluster-name.mongodb.net/hospital_db?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=24h
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# Email Service
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM_NAME=Meditrack Hospital

# Razorpay Payment Gateway
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Logging
LOG_LEVEL=debug
LOG_FILE=./logs/app.log

# Admin User
ADMIN_EMAIL=admin@hospital.com
ADMIN_PASSWORD=secure_password_here
```

### Frontend Environment Variables (`client/.env`)

```ini
# React Configuration
PORT=3000
BROWSER=none
SKIP_PREFLIGHT_CHECK=true

# API Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=10000

# Razorpay Public Key (PUBLIC - safe to expose)
REACT_APP_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx

# Feature Flags
REACT_APP_ENABLE_APPOINTMENTS=true
REACT_APP_ENABLE_LAB_TESTS=true
REACT_APP_ENABLE_PAYMENTS=true
```

### Environment Variables Checklist

- [ ] MongoDB connection string set
- [ ] JWT secrets configured
- [ ] Razorpay keys configured
- [ ] Email service credentials set
- [ ] Frontend URL configured
- [ ] No secrets in version control

---

## 🏗 Backend Architecture

### Server Initialization (`server.js`)

The Express server is configured with:

```javascript
// Core middleware
- CORS configuration
- Helmet for security headers
- Body parser for JSON/form-data
- Rate limiting for DDoS protection
- Request logging with Morgan

// Database connection
- MongoDB Atlas via Mongoose
- Connection pooling

// Routes mounted
- auth - Authentication
- appointments - Appointments
- invoices - Invoicing
- records - Medical records
- beds - Bed management
- wards - Ward management
- payments - Payments
- labtests - Lab tests
- patients - Patient data
- doctors - Doctor data
- admin - Admin operations

// Error handling
- Global error handler middleware
- 404 handling
- Unhandled promise rejection catching
```

### Key Middleware

#### Authentication Middleware (`middleware/auth.js`)

- Extracts JWT token from Authorization header
- Verifies token with JWT_SECRET
- Populates `req.user` with decoded user data
- Performs role-based access checks
- Handles token expiration

```javascript
// Usage in routes:
router.get("/protected-route", auth, (req, res) => {
  // req.user contains: userId, email, role, hospitalId
});

// Role-based protection:
router.post("/admin-only", auth, admin, (req, res) => {
  // Only admin users can access
});
```

#### Audit Logging (`middleware/auditLog.js`)

- Logs all API requests
- Tracks user actions
- Records request parameters and responses
- Maintains audit trail for compliance

#### Error Handler

- Catches all errors in routes
- Formats error responses
- Logs errors for debugging
- Returns appropriate HTTP status codes

### Database Connection

MongoDB connection via Mongoose with:

- Connection pooling for performance
- Automatic reconnection attempts
- Connection monitoring
- Database validation on startup

---

## 🎨 Frontend Structure

### App Flow

```
App (Main Entry)
├── AuthContext (Global Auth State)
├── Routes (React Router)
│   ├── /login → Login Component
│   ├── /register → Register Component
│   └── Protected Routes (requires auth)
│       ├── /patient/* → PatientDashboard
│       ├── /doctor/* → DoctorDashboard
│       ├── /receptionist/* → ReceptionistDashboard
│       └── /admin/* → AdminDashboard
└── Navbar (Navigation)
```

### Context API (`AuthContext.js`)

Provides global authentication state:

- `user` - Current logged-in user
- `token` - JWT authentication token
- `loading` - Loading state
- `login()` - Login method
- `register()` - Registration method
- `logout()` - Logout method
- `refreshToken()` - Token refresh

### Component Architecture

**Patient Components:**

- `PatientDashboard` - Main patient view with appointments and records
- `HealthCard` - Display patient health information
- `PatientSearch` - Search for medical records

**Doctor Components:**

- `DoctorDashboard` - Doctor's patient management and appointments
- `AddRecord` - Create medical records
- `PatientSearch` - Find patient information

**Admin Components:**

- User management
- System settings
- Analytics and reports
- Audit logs

**Shared Components:**

- `Navbar` - Navigation bar
- `BedDashboard` - Bed management interface
- `InvoiceList` - Invoice display and filtering
- `MedicalRecords` - Records management

### API Integration (`utils/api.js`)

Axios instance with:

- Base URL configuration
- Automatic token injection in headers
- Request/response interceptors
- Error handling (401 redirects to login)
- Timeout configuration

```javascript
// Usage:
const response = await apiClient.get("appointments");
const newInvoice = await apiClient.post("invoices", invoiceData);
```

---

## 🔌 API Reference

### Authentication Endpoints

#### Register User

```http
POST auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "patient"  // or "doctor", "receptionist"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": { id, name, email, role }
}
```

#### Login

```http
POST auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "refreshToken": "refresh_token_here",
  "user": { id, name, email, role }
}
```

#### Get Current User

```http
GET auth/me
Authorization: Bearer <token>

Response:
{
  "success": true,
  "user": { id, name, email, role, hospitalId }
}
```

#### Refresh Token

```http
POST auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "refresh_token_here"
}

Response:
{
  "success": true,
  "token": "new_jwt_token"
}
```

### Appointment Endpoints

#### Get All Appointments

```http
GET appointments
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "_id": "appointment_id",
      "patientId": { _id, name, email },
      "doctorId": { _id, name, specialization },
      "date": "2025-03-25T10:00:00Z",
      "status": "scheduled",
      "notes": "Regular checkup"
    }
  ]
}
```

#### Create Appointment

```http
POST appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "doctorId": "doctor_object_id",
  "date": "2025-03-25T10:00:00Z",
  "notes": "Regular checkup"
}

Response:
{
  "success": true,
  "appointment": { _id, patientId, doctorId, date, status }
}
```

#### Update Appointment

```http
PUT appointments/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2025-03-26T10:00:00Z",
  "status": "rescheduled"
}
```

#### Delete Appointment

```http
DELETE appointments/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Appointment deleted"
}
```

### Medical Records Endpoints

#### Get Records

```http
GET records
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "_id": "record_id",
      "patientId": { _id, name, email },
      "doctorId": { _id, name },
      "diagnosis": "Hypertension",
      "treatment": "Beta blockers",
      "createdAt": "2025-03-20T10:00:00Z"
    }
  ]
}
```

#### Create Medical Record

```http
POST records
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "patientId": "patient_id",
  "diagnosis": "Disease name",
  "treatment": "Treatment details",
  "medications": ["med1", "med2"],
  "image": <file>
}
```

### Invoice Endpoints

#### Get Invoices

```http
GET invoices
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "_id": "invoice_id",
      "patientId": { _id, name },
      "items": ["service1", "service2"],
      "subtotal": 5000,
      "tax": 900,
      "totalAmount": 5900,
      "status": "pending",
      "createdAt": "2025-03-20T10:00:00Z"
    }
  ]
}
```

#### Create Invoice

```http
POST invoices
Authorization: Bearer <token> (requires doctor/receptionist)
Content-Type: application/json

{
  "patientId": "patient_id",
  "items": ["Service 1", "Service 2"],
  "amounts": [3000, 2000],
  "subtotal": 5000,
  "tax": 900,
  "totalAmount": 5900
}
```

#### Get Invoice PDF

```http
GET invoices/:id/pdf
Authorization: Bearer <token>

Response: PDF file download
```

### Bed Management Endpoints

#### Get All Beds

```http
GET beds
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "_id": "bed_id",
      "bedNumber": "A-101",
      "wardId": { _id, name },
      "status": "available", // or "occupied", "cleaning"
      "patientId": null or { _id, name },
      "createdAt": "2025-03-20"
    }
  ]
}
```

#### Get Bed Statistics

```http
GET beds/stats
Authorization: Bearer <token>

Response:
{
  "totalBeds": 75,
  "occupiedBeds": 45,
  "availableBeds": 28,
  "cleaningBeds": 2,
  "occupancyRate": "60%"
}
```

#### Assign Patient to Bed

```http
PUT beds/:id/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "patient_id"
}

Response:
{
  "success": true,
  "bed": { _id, bedNumber, status, patientId }
}
```

#### Discharge Patient

```http
PUT beds/:id/discharge
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Patient discharged, bed marked for cleaning"
}
```

### Payment Endpoints

#### Create Razorpay Order

```http
POST invoices/:id/create-order
Authorization: Bearer <token>

Response:
{
  "orderId": "order_1234567890",
  "amount": 589900,
  "currency": "INR",
  "key": "rzp_test_xxxxxxxxxx"
}
```

#### Verify Payment

```http
POST invoices/:id/verify-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "razorpay_order_id": "order_id",
  "razorpay_payment_id": "pay_id",
  "razorpay_signature": "signature_hash"
}

Response:
{
  "success": true,
  "message": "Payment verified and invoice marked as paid"
}
```

### Lab Tests Endpoints

#### Get Lab Tests

```http
GET labtests
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "_id": "test_id",
      "patientId": { _id, name },
      "doctorId": { _id, name },
      "testType": "Blood Test",
      "status": "pending", // or "completed"
      "result": null or "test results"
    }
  ]
}
```

#### Create Lab Test

```http
POST labtests
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "patient_id",
  "testType": "Blood Test",
  "description": "Routine checkup"
}
```

---

## 🔐 Authentication & Authorization

### JWT Flow

1. **Registration/Login**: User credentials → Authentication endpoint
2. **Token Generation**: Server validates and issues JWT token
3. **Token Storage**: Frontend stores token in localStorage
4. **API Requests**: Token sent in Authorization header
5. **Token Validation**: Middleware verifies token on every request
6. **Token Refresh**: Refresh endpoint issues new token before expiration

### Token Structure

```javascript
// JWT Payload
{
  userId: "user_object_id",
  email: "user@example.com",
  role: "patient", // or "doctor", "receptionist", "admin"
  hospitalId: "hospital_id",
  iat: 1616161616,  // issued at
  exp: 1616248016   // expiration
}
```

### Role-Based Access Control

| Permission             | Patient | Doctor | Receptionist | Admin |
| ---------------------- | ------- | ------ | ------------ | ----- |
| Book Appointments      | ✅      | ✅     | ✅           | ✅    |
| View Own Records       | ✅      | ✅     | ✅           | ✅    |
| Create Medical Records | ❌      | ✅     | ❌           | ✅    |
| Create Invoices        | ❌      | ✅     | ✅           | ✅    |
| Manage Beds            | ❌      | ❌     | ✅           | ✅    |
| View Analytics         | ❌      | ❌     | ❌           | ✅    |
| User Management        | ❌      | ❌     | ❌           | ✅    |

---

## 💳 Payment Integration (Razorpay)

### Razorpay Setup

1. **Create Account**: Sign up at https://razorpay.com
2. **Get Credentials**:
   - Test API Key ID (`RAZORPAY_KEY_ID`)
   - Test API Key Secret (`RAZORPAY_KEY_SECRET`)
3. **Update `.env`**: Add credentials to backend `.env`
4. **Update Frontend**: Add public key to `client/.env`

### Payment Flow

```
┌─────────────────────────────────────────────────────┐
│ 1. Patient Clicks "Pay" on Invoice                   │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 2. Frontend: POST invoices/:id/create-order    │
│    Backend creates Razorpay order                    │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 3. Razorpay Checkout Widget Opens                   │
│    User enters payment details (card, UPI, etc.)    │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 4. Razorpay Processes Payment                       │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 5. Frontend: POST invoices/:id/verify-payment  │
│    Send signature for verification                  │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 6. Backend: Validate Signature & Mark Invoice Paid  │
│    Return success response                          │
└────────────────┬──────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ 7. Payment Success! User can download receipt       │
└─────────────────────────────────────────────────────┘
```

### Test Cards for Development

| Card             | CVV | Date       | Status  |
| ---------------- | --- | ---------- | ------- |
| 4111111111111111 | Any | Any future | Success |
| 4222222222222220 | Any | Any future | Failure |

---

## 📊 Database Models

### User Model

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: patient, doctor, receptionist, admin),
  phone: String,
  address: String,
  hospitalId: ObjectId (ref: Hospital),
  createdAt: Date,
  updatedAt: Date
}
```

### Appointment Model

```javascript
{
  patientId: ObjectId (ref: User),
  doctorId: ObjectId (ref: User),
  date: Date,
  status: String (scheduled, completed, cancelled),
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### MedicalRecord Model

```javascript
{
  patientId: ObjectId (ref: User),
  doctorId: ObjectId (ref: User),
  diagnosis: String,
  treatment: String,
  medications: [String],
  attachments: [{ filename, url }],
  createdAt: Date,
  updatedAt: Date
}
```

### Invoice Model

```javascript
{
  patientId: ObjectId (ref: User),
  items: [String],
  amounts: [Number],
  subtotal: Number,
  tax: Number,
  totalAmount: Number,
  status: String (pending, paid, cancelled),
  razorpayOrderId: String,
  razorpayPaymentId: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Bed Model

```javascript
{
  bedNumber: String,
  wardId: ObjectId (ref: Ward),
  status: String (available, occupied, cleaning),
  patientId: ObjectId (ref: User) or null,
  createdAt: Date,
  updatedAt: Date
}
```

### Ward Model

```javascript
{
  name: String,
  totalBeds: Number,
  type: String (ICU, General, Private, etc.),
  createdAt: Date,
  updatedAt: Date
}
```

---

## ✅ Testing

### Test Framework Setup

- **Framework**: Jest
- **HTTP Testing**: Supertest
- **Database**: MongoDB Memory Server (in-memory for testing)
- **Mocks**: Jest mocks for external services

### Run Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode (re-run on file changes)
npm run test:watch

# Run specific test file
npm test -- auth.test.js

# Run tests matching pattern
npm test -- --testNamePattern="registration"
```

### Test Files

```
tests/
├── setup.js                    # Test environment setup
├── auth.test.js               # Authentication tests
├── appointments.test.js       # Appointment CRUD tests
├── invoices.test.js          # Invoice tests
├── records.test.js           # Medical records tests
├── beds.test.js              # Bed management tests
├── security.test.js          # Security tests
└── integration.test.js        # End-to-end integration tests
```

### Example Test

```javascript
describe("Patient Registration", () => {
  it("should register a new patient", async () => {
    const res = await request(app).post("auth/register").send({
      name: "John Doe",
      email: "john@test.com",
      password: "password123",
      role: "patient",
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });
});
```

### Running Comprehensive Tests

```bash
# Run all comprehensive tests
node run_tests.js

# This tests:
# - Registration (Patient, Doctor, Receptionist)
# - Medical Records operations
# - Appointments management
# - Bed Management operations
# - Invoice creation and payments
# - Lab Tests
```

---

## 🐛 Troubleshooting

### Common Issues & Solutions

#### 1. Port Already in Use (EADDRINUSE :5000)

**Problem**: Port 5000 is already in use

**Solutions**:

```bash
# Option 1: Use a different port
PORT=5001 npm run server

# Option 2: Kill process using port 5000 (macOS/Linux)
lsof -i :5000
kill -9 <PID>

# Option 2: Kill process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

#### 2. MongoDB Connection Error

**Problem**: `MongoServerError: connect ECONNREFUSED`

**Solutions**:

```bash
# Check MongoDB URI in .env
# Ensure MongoDB Atlas cluster is running
# Verify IP whitelist allows your connection

# Test connection:
mongosh "mongodb+srv://username:password@cluster.mongodb.net/hospital_db"
```

#### 3. JWT Token Invalid (401 Unauthorized)

**Problem**: API returns 401 for authenticated requests

**Solutions**:

1. Verify token is stored in localStorage
2. Check Authorization header format: `Bearer <token>`
3. Confirm JWT_SECRET is same on backend
4. Token might be expired, refresh it
5. Clear tokens and login again

```javascript
// Debug token:
console.log(localStorage.getItem("token"));
// Headers should be: Authorization: Bearer <token>
```

#### 4. CORS Error

**Problem**: `Access to XMLHttpRequest blocked by CORS policy`

**Solutions**:

```javascript
// In server.js, verify CORS config:
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
```

#### 5. Razorpay Payment Failure

**Problem**: Payment gateway returns error

**Solutions**:

1. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in `.env`
2. Check if keys are test keys (not production)
3. Ensure amount is in paise (multiply by 100)
4. Use test card credentials for development

#### 6. File Upload Error

**Problem**: Unable to upload medical records/images

**Solutions**:

```bash
# Verify uploads directory exists
mkdir -p ./uploads/medical-images

# Check file permissions
chmod -R 755 ./uploads

# Verify file size limit in .env
MAX_FILE_SIZE=5242880  # 5MB
```

#### 7. Email Not Sending

**Problem**: Password reset emails not received

**Solutions**:

```javascript
// Check .env:
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=app-password  // Use App Password, not Gmail password

// Verify app password:
// 1. Enable 2FA on Gmail
// 2. Generate App Password
// 3. Use App Password in .env
```

#### 8. React "Module not found" Error

**Problem**: Front-end fails to start with missing modules

**Solutions**:

```bash
cd client
rm -rf node_modules package-lock.json
npm install
npm start
```

#### 9. Database Query Error

**Problem**: `Cast to ObjectId failed for value`

**Solutions**:

- Verify IDs are valid MongoDB ObjectIDs
- Check type of ID (string vs ObjectId)
- Use `.toString()` when needed
- Validate input IDs before database queries

#### 10. Server Crashes on Startup

**Problem**: Node process exits immediately

**Solutions**:

```bash
# Check error logs
npm run server 2>&1 | tee app.log

# Verify all dependencies installed
npm install

# Verify Node version
node --version  # Should be v14+

# Check for syntax errors
npm run lint   # If eslint configured
```

### Debug Mode

```bash
# Run with debug logging
DEBUG=* npm run server

# Or with specific namespace
DEBUG=hospital:* npm run server

# Node inspector for breakpoint debugging
node --inspect server.js
# Then open chrome://inspect
```

### Performance Issues

```bash
# Check MongoDB connection pool
# Increase pool size in db.js:
mongoose.connect(uri, {
  maxPoolSize: 10,
  minPoolSize: 2
});

# Check memory usage
node --max-old-space-size=4096 server.js
```

---

## 🚀 Deployment

### Production Checklist

- [ ] Update `.env` with production values
- [ ] Use HTTPS certificates (Let's Encrypt)
- [ ] Enable strict CORS settings
- [ ] Set up database backups
- [ ] Configure monitoring and logging
- [ ] Run security audit
- [ ] Load test the application
- [ ] Set up CI/CD pipeline
- [ ] Configure health checks
- [ ] Plan rollback strategy

### Deployment Platforms

#### Heroku

```bash
heroku login
heroku create app-name
git push heroku main
```

#### AWS EC2

```bash
# SSH into instance
ssh -i key.pem ubuntu@ec2-instance-ip

# Install Node and dependencies
curl -sL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <repo>
cd patient_recied_management
npm install
```

#### DigitalOcean

```bash
# Similar to AWS EC2
# Use DigitalOcean App Platform for easier deployment
```

#### Vercel (Frontend only)

```bash
cd client
npm install -g vercel
vercel
```

### Environment-Specific Configuration

```javascript
// config/environment.js
const config = {
  development: {
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    logLevel: "debug",
  },
  production: {
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    logLevel: "warn",
    allowedOrigins: ["https://yourdomain.com"],
  },
  test: {
    mongoUri: "mongodb://localhost/hospital_test",
    jwtSecret: "test-secret",
  },
};
```

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Fork & Clone

```bash
git clone https://github.com/yourusername/patient-record-management.git
cd patient_recied_management
git checkout -b feature/your-feature-name
```

### Development Workflow

1. Create a feature branch
2. Make changes
3. Run tests to ensure nothing breaks
4. Commit with descriptive messages
5. Push to your fork
6. Create Pull Request with description

### Code Standards

- Use ESLint for code style:

  ```bash
  npm run lint
  npm run lint:fix
  ```

- Use Prettier for formatting:

  ```bash
  npm run format
  ```

- Write meaningful commit messages:
  ```
  feat: Add bed management dashboard
  fix: Resolve JWT token expiration issue
  docs: Update API documentation
  refactor: Optimize database queries
  ```

### Pull Request Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update

## Testing

- [ ] Unit tests added
- [ ] Integration tests passed
- [ ] Manual testing done

## Screenshots (if UI change)

[Add screenshots]

## Checklist

- [ ] Code follows style guide
- [ ] No new warnings generated
- [ ] Tests pass locally
```

---

## 📞 Support

### Getting Help

- **Documentation**: See [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) for command cheat sheet
- **Testing Guide**: See [TESTING.md](./TESTING.md) for detailed testing instructions
- **Deployment Guide**: See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
- **Security Audit**: See [AUDIT_REPORT.md](./AUDIT_REPORT.md)

### Report Issues

1. Check if issue already exists
2. Provide clear description with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots/logs
   - Environment details (OS, Node version, etc.)

### Contact

- 📧 Email: support@meditrack.local
- 🐛 Issues: GitHub Issues
- 💬 Discussions: GitHub Discussions

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- MongoDB Atlas for database hosting
- Razorpay for payment gateway
- React community for excellent documentation
- All contributors who have helped improve this project

---

## 📝 Version History

| Version | Date         | Changes                            |
| ------- | ------------ | ---------------------------------- |
| 1.0.0   | Mar 24, 2025 | Initial release with core features |
| 0.9.0   | Mar 20, 2025 | Beta testing and bug fixes         |
| 0.8.0   | Mar 15, 2025 | Bed management implementation      |
| 0.7.0   | Mar 10, 2025 | Payment integration                |

---

## 🎓 Learning Resources

- [MERN Stack Tutorial](https://www.mongodb.com/developer/languages/javascript/mern-stack-tutorial/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB University](https://university.mongodb.com/)
- [REST API Design Best Practices](https://restfulapi.net/)

---

**Last Updated**: March 24, 2025 | **Status**: Production Ready ✅

For the latest updates and documentation, visit the [project repository](https://github.com/yourusername/patient-record-management).
