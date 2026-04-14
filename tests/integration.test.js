/**
 * Integration Tests
 * Full workflow tests simulating real hospital scenarios
 */

const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Invoice = require('../models/Invoice');
const MedicalRecord = require('../models/MedicalRecord');
const LabTest = require('../models/LabTest');
const RegistrationRequest = require('../models/RegistrationRequest');
const { seedUsers } = require('./setup');

let app;
let server;

beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use('auth', require('../routes/auth'));
    app.use('appointments', require('../routes/appointments'));
    app.use('invoices', require('../routes/invoices'));
    app.use('records', require('../routes/records'));
    app.use('labtests', require('../routes/labtests'));
    app.use('admin', require('../routes/admin'));

    server = app.listen(0);
});

afterAll(async () => {
    if (server) server.close();
});

describe('Full Hospital Workflow Integration Tests', () => {
    beforeEach(async () => {
        await seedUsers(User);
    });

    describe('Complete Patient Journey', () => {
        test('Full patient journey across appointment and billing', async () => {
            // Registration
            const registrationResp = await request(app)
                .post('auth/register')
                .send({
                    name: 'Integration Test Patient',
                    email: 'integrationpatient@test.com',
                    password: 'password123',
                    role: 'patient',
                    bloodGroup: 'O+',
                    phone: '9876543210'
                });

            expect(registrationResp.status).toBe(201);
            expect(registrationResp.body).toHaveProperty('accessToken');
            expect(registrationResp.body.user).toHaveProperty('patientId');

            const patientToken = registrationResp.body.accessToken;
            const patientId = registrationResp.body.user.id;

            // Get seeded doctor
            const doctor = await User.findOne({ role: 'doctor' });
            expect(doctor).toBeTruthy();
            const doctorId = doctor._id;

            // Book appointment
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 7);

            const bookResp = await request(app)
                .post('appointments')
                .set('x-auth-token', patientToken)
                .send({
                    doctorId,
                    date: futureDate,
                    timeSlot: '10:00 AM',
                    reason: 'General Checkup',
                    consultationFee: 500,
                });

            expect(bookResp.status).toBe(201);
            const appointmentId = bookResp.body._id;
            expect(bookResp.body).toHaveProperty('_id');
            expect(bookResp.body).toHaveProperty('status', 'pending');

            // Doctor views appointments
            const doctorToken = jwt.sign(
                { userId: doctorId, role: doctor.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const doctorViewResp = await request(app)
                .get('appointments')
                .set('x-auth-token', doctorToken);

            expect(doctorViewResp.status).toBe(200);
            expect(Array.isArray(doctorViewResp.body)).toBe(true);

            // Doctor confirms appointment
            const confirmResp = await request(app)
                .put(`appointments/${appointmentId}`)
                .set('x-auth-token', doctorToken)
                .send({ status: 'confirmed' });

            expect(confirmResp.status).toBe(200);
            expect(confirmResp.body).toHaveProperty('status', 'confirmed');

            // Doctor creates record
            const recordResp = await request(app)
                .post('records')
                .set('x-auth-token', doctorToken)
                .send({
                    patientId,
                    disease: 'Hypertension',
                    diagnosis: 'Grade 1 Hypertension',
                    treatment: 'Lisinopril 10mg daily',
                    recordType: 'consultation',
                    symptoms: ['Headache', 'Occasional dizziness'],
                    medications: [
                        {
                            name: 'Lisinopril',
                            dosage: '10mg',
                            frequency: 'Once daily',
                            duration: '30 days',
                        },
                    ],
                    status: 'active',
                });

            expect(recordResp.status).toBe(201);
            const recordId = recordResp.body._id;

            // Patient views record
            const viewRecordResp = await request(app)
                .get(`records/${recordId}`)
                .set('x-auth-token', patientToken);

            expect(viewRecordResp.status).toBe(200);
            expect(viewRecordResp.body).toHaveProperty('disease', 'Hypertension');

            // Doctor creates lab test
            const labResp = await request(app)
                .post('labtests')
                .set('x-auth-token', doctorToken)
                .send({
                    patientId,
                    testType: 'Blood Pressure',
                    cost: 200,
                    notes: 'Check BP levels after medication',
                });

            expect(labResp.status).toBe(201);
            expect(labResp.body).toHaveProperty('status', 'pending');

            // Receptionist creates invoice
            const receptionist = await User.findOne({ role: 'receptionist' });
            expect(receptionist).toBeTruthy();
            const receptionistToken = jwt.sign(
                { userId: receptionist._id, role: receptionist.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const invoiceResp = await request(app)
                .post('invoices')
                .set('x-auth-token', receptionistToken)
                .send({
                    patientId,
                    appointmentId,
                    items: [
                        { name: 'Consultation Fee', type: 'consultation', amount: 500 },
                        { name: 'Lab Test', type: 'test', amount: 200 },
                    ],
                    subtotal: 700,
                    tax: 70,
                    totalAmount: 770,
                    paymentStatus: 'unpaid',
                });

            expect(invoiceResp.status).toBe(201);
            const invoiceId = invoiceResp.body._id;

            // Patient views invoice list
            const invoicesListResp = await request(app)
                .get(`invoices/${patientId}`)
                .set('x-auth-token', patientToken);

            expect(invoicesListResp.status).toBe(200);
            expect(Array.isArray(invoicesListResp.body)).toBe(true);
            expect(invoicesListResp.body.length).toBeGreaterThan(0);

            // Patient updates payment status
            const payResp = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', patientToken)
                .send({ paymentStatus: 'paid', paymentMethod: 'card' });

            expect(payResp.status).toBe(200);
            expect(payResp.body).toHaveProperty('paymentStatus', 'paid');

            // Patient downloads invoice PDF
            const pdfResp = await request(app)
                .get(`invoices/${invoiceId}/pdf`)
                .set('x-auth-token', patientToken);

            expect(pdfResp.status).toBe(200);
            expect(pdfResp.headers['content-type']).toContain('application/pdf');

            // Doctor updates medical record status
            const updateRecordResp = await request(app)
                .put(`records/${recordId}`)
                .set('x-auth-token', doctorToken)
                .send({
                    status: 'ongoing',
                    followUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                });

            expect(updateRecordResp.status).toBe(200);
            expect(updateRecordResp.body).toHaveProperty('status', 'ongoing');
        });
    });

    describe('Doctor Registration & Approval Workflow', () => {

        test('5. Doctor Confirms Appointment', async () => {
            const doctorUser = await User.findById(doctorId);
            const doctorToken = jwt.sign(
                { userId: doctorUser._id, role: doctorUser.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .put(`appointments/${appointmentId}`)
                .set('x-auth-token', doctorToken)
                .send({ status: 'confirmed' });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'confirmed');
        });

        test('6. Doctor Creates Medical Record', async () => {
            const doctorUser = await User.findById(doctorId);
            const doctorToken = jwt.sign(
                { userId: doctorUser._id, role: doctorUser.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .post('records')
                .set('x-auth-token', doctorToken)
                .send({
                    patientId: patientId,
                    disease: 'Hypertension',
                    diagnosis: 'Grade 1 Hypertension',
                    treatment: 'Prescribed Lisinopril 10mg daily',
                    recordType: 'consultation',
                    symptoms: ['Headache', 'Occasional dizziness'],
                    medications: [
                        {
                            name: 'Lisinopril',
                            dosage: '10mg',
                            frequency: 'Once daily',
                            duration: '30 days'
                        }
                    ],
                    status: 'active'
                });

            expect(response.status).toBe(201);
            recordId = response.body._id;
        });

        test('7. Patient Views Their Medical Record', async () => {
            const response = await request(app)
                .get(`records/${recordId}`)
                .set('x-auth-token', patientToken);

            expect(response.status).toBe(200);
            expect(response.body.disease).toBe('Hypertension');
        });

        test('8. Doctor Creates Lab Test Order', async () => {
            const doctorUser = await User.findById(doctorId);
            const doctorToken = jwt.sign(
                { userId: doctorUser._id, role: doctorUser.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .post('labtests')
                .set('x-auth-token', doctorToken)
                .send({
                    patientId: patientId,
                    testType: 'Blood Pressure',
                    cost: 200,
                    notes: 'Check BP levels after medication'
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('status', 'pending');
        });

        test('9. Receptionist Creates Invoice from Appointment', async () => {
            const receptionist = await User.findOne({ role: 'receptionist' });
            const receptionistToken = jwt.sign(
                { userId: receptionist._id, role: receptionist.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', receptionistToken)
                .send({
                    patientId: patientId,
                    appointmentId: appointmentId,
                    items: [
                        { name: 'Consultation Fee', type: 'consultation', amount: 500 },
                        { name: 'Lab Test', type: 'test', amount: 200 }
                    ],
                    subtotal: 700,
                    tax: 70,
                    totalAmount: 770,
                    paymentStatus: 'unpaid'
                });

            expect(response.status).toBe(201);
            invoiceId = response.body._id;
            expect(response.body.appointmentId).toBe(appointmentId);
        });

        test('10. Patient Views Invoice', async () => {
            const response = await request(app)
                .get(`invoices/${patientId}`)
                .set('x-auth-token', patientToken);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
        });

        test('11. Patient Updates Invoice Payment Status', async () => {
            const response = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', patientToken)
                .send({
                    paymentStatus: 'paid',
                    paymentMethod: 'card'
                });

            expect(response.status).toBe(200);
            expect(response.body.paymentStatus).toBe('paid');
        });

        test('12. Patient Downloads Invoice PDF', async () => {
            const response = await request(app)
                .get(`invoices/${invoiceId}/pdf`)
                .set('x-auth-token', patientToken);

            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toContain('application/pdf');
        });

        test('13. Doctor Updates Medical Record Status', async () => {
            const doctorUser = await User.findById(doctorId);
            const doctorToken = jwt.sign(
                { userId: doctorUser._id, role: doctorUser.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .put(`records/${recordId}`)
                .set('x-auth-token', doctorToken)
                .send({
                    status: 'ongoing',
                    followUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                });

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('ongoing');
        });
    });

    describe('Doctor Registration & Approval Workflow', () => {
        test('1. Doctor Registration Request Submitted', async () => {
            const response = await request(app)
                .post('auth/register')
                .send({
                    name: 'Dr. New Doctor',
                    email: 'newdoctor@test.com',
                    password: 'password123',
                    role: 'doctor',
                    specialization: 'Cardiology',
                    licenseNumber: 'LIC999999'
                });

            expect(response.status).toBe(201);
            expect(response.body.message).toContain('admin approval');
        });

        test('2. Admin Views Pending Doctor Requests', async () => {
            const admin = await User.findOne({ role: 'admin' });
            const adminToken = jwt.sign(
                { userId: admin._id, role: admin.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .get('admin/pending-doctors')
                .set('x-auth-token', adminToken);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('3. Admin Approves Doctor Request', async () => {
            const regReq = await RegistrationRequest.findOne({ email: 'newdoctor@test.com' });
            expect(regReq).toBeDefined();

            const admin = await User.findOne({ role: 'admin' });
            const adminToken = jwt.sign(
                { userId: admin._id, role: admin.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .put(`admin/approve-request/${regReq._id}`)
                .set('x-auth-token', adminToken)
                .send({
                    hospitalId: null
                });

            expect(response.status).toBe(200);
        });

        test('4. Doctor Can Login After Approval', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'newdoctor@test.com',
                    password: 'password123'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body.user.role).toBe('doctor');
        });
    });

    describe('Receptionist Workflow', () => {
        let patientToken;
        let patientId;
        let receptionistToken;

        test('1. Patient Registration', async () => {
            const response = await request(app)
                .post('auth/register')
                .send({
                    name: 'Receptionist Test Patient',
                    email: 'receppatient@test.com',
                    password: 'password123',
                    role: 'patient'
                });

            expect(response.status).toBe(201);
            patientToken = response.body.accessToken;
            patientId = response.body.user.id;
        });

        test('2. Receptionist Books Appointment for Patient', async () => {
            const receptionist = await User.findOne({ role: 'receptionist' });
            const doctor = await User.findOne({ role: 'doctor' });

            receptionistToken = jwt.sign(
                { userId: receptionist._id, role: receptionist.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 7);

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', receptionistToken)
                .send({
                    patientId: patientId,
                    doctorId: doctor._id,
                    date: futureDate,
                    timeSlot: '02:00 PM',
                    reason: 'Routine Checkup'
                });

            expect(response.status).toBe(201);
        });

        test('3. Receptionist Creates Invoice', async () => {
            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', receptionistToken)
                .send({
                    patientId: patientId,
                    items: [
                        { name: 'Consultation', type: 'consultation', amount: 500 }
                    ],
                    subtotal: 500,
                    tax: 50,
                    totalAmount: 550
                });

            expect(response.status).toBe(201);
        });
    });

    describe('Multi-Role Authorization', () => {
        test('Patient cannot access admin endpoints', async () => {
            const patient = await User.findOne({ role: 'patient' });

            const patientToken = jwt.sign(
                { userId: patient._id, role: patient.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const response = await request(app)
                .get('admin/pending-doctors')
                .set('x-auth-token', patientToken);

            expect(response.status).toBe(401);
        });

        test('Doctor cannot access patient-only endpoints', async () => {
            const doctor = await User.findOne({ role: 'doctor' });

            const doctorToken = jwt.sign(
                { userId: doctor._id, role: doctor.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            // Doctor should not be able to view patient's personal health card
            const response = await request(app)
                .get('patient/health-card')
                .set('x-auth-token', doctorToken);

            expect([401, 403, 404]).toContain(response.status);
        });
    });
});
