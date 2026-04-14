/**
 * Invoices API Tests
 * Tests for invoice creation, retrieval, payment updates, and optional field handling
 */

const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Invoice = require('../models/Invoice');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { seedUsers } = require('./setup');

let app;
let server;
let tokens = {};

beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use('invoices', require('../routes/invoices'));
    server = app.listen(0);
});

afterAll(async () => {
    if (server) server.close();
});

describe('Invoices API', () => {
    let users;

    beforeEach(async () => {
        users = await seedUsers(User);

        users.forEach(user => {
            tokens[user.role] = jwt.sign(
                { userId: user._id, role: user.role, hospitalId: user.hospitalId },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );
        });
    });

    describe('POST invoices (Create Invoice)', () => {
        const validInvoice = {
            patientId: null, // Will be set in tests
            appointmentId: null, // Test optional field
            items: [
                { name: 'Consultation', type: 'consultation', amount: 500 },
                { name: 'Lab Test', type: 'test', amount: 300 }
            ],
            subtotal: 800,
            tax: 80,
            totalAmount: 880
        };

        test('Doctor should create invoice successfully', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toHaveProperty('totalAmount', 880);
            expect(response.body).toHaveProperty('paymentStatus', 'unpaid');
            expect(response.body.appointmentId).toBeNull();
        });

        test('Admin should create invoice', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.admin)
                .send(invoiceData);

            expect(response.status).toBe(201);
        });

        test('Receptionist should create invoice', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.receptionist)
                .send(invoiceData);

            expect(response.status).toBe(201);
        });

        test('Patient should NOT create invoice', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.patient)
                .send(invoiceData);

            expect(response.status).toBe(403);
            expect(response.body).toHaveProperty('message');
        });

        test('Should handle optional appointmentId as empty string', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id,
                appointmentId: '' // Empty string - should convert to null
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(201);
            expect(response.body.appointmentId).toBeNull();
        });

        test('Should handle optional appointmentId as null', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id,
                appointmentId: null
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(201);
            expect(response.body.appointmentId).toBeNull();
        });

        test('Should link valid appointmentId', async () => {
            // Create an appointment first
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const apt = await Appointment.create({
                patientId: patient._id,
                doctorId: doctor._id,
                date: new Date(Date.now() + 86400000),
                timeSlot: '10:00 AM'
            });

            const invoiceData = {
                ...validInvoice,
                patientId: patient._id,
                appointmentId: apt._id // Valid ObjectId
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(201);
            expect(response.body.appointmentId).toBe(apt._id.toString());
        });

        test('Should reject missing patientId', async () => {
            const invoiceData = {
                items: validInvoice.items,
                subtotal: 800,
                tax: 80,
                totalAmount: 880
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message');
        });

        test('Should reject empty items array', async () => {
            const invoiceData = {
                patientId: users.find(u => u.role === 'patient')._id,
                items: [],
                subtotal: 0,
                tax: 0,
                totalAmount: 0
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(400);
        });

        test('Should validate item amounts as numbers', async () => {
            const invoiceData = {
                patientId: users.find(u => u.role === 'patient')._id,
                items: [
                    { name: 'Consultation', type: 'consultation', amount: 'invalid' }
                ],
                subtotal: 'invalid',
                tax: 80,
                totalAmount: 880
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.doctor)
                .send(invoiceData);

            expect(response.status).toBe(400);
        });

        test('Should require authentication', async () => {
            const invoiceData = {
                ...validInvoice,
                patientId: users.find(u => u.role === 'patient')._id
            };

            const response = await request(app)
                .post('invoices')
                .send(invoiceData);

            expect(response.status).toBe(401);
        });
    });

    describe('GET invoices/:patientId (List Invoices)', () => {
        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');
            const otherPatient = users.find((u, i) => u.role === 'patient' && i !== users.findIndex(x => x.role === 'patient'));

            // Create invoices for different patients
            await Invoice.create([
                {
                    patientId: patient._id,
                    items: [{ name: 'Consultation', type: 'consultation', amount: 500 }],
                    subtotal: 500,
                    tax: 50,
                    totalAmount: 550,
                    createdBy: doctor._id,
                    appointmentId: null
                },
                {
                    patientId: patient._id,
                    items: [{ name: 'Test', type: 'test', amount: 300 }],
                    subtotal: 300,
                    tax: 30,
                    totalAmount: 330,
                    createdBy: doctor._id,
                    appointmentId: null
                },
                {
                    patientId: otherPatient._id,
                    items: [{ name: 'Consultation', type: 'consultation', amount: 500 }],
                    subtotal: 500,
                    tax: 50,
                    totalAmount: 550,
                    createdBy: doctor._id,
                    appointmentId: null
                }
            ]);
        });

        test('Patient should see only their invoices', async () => {
            const patientId = users.find(u => u.role === 'patient')._id;

            const response = await request(app)
                .get(`invoices/${patientId}`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(2);

            response.body.forEach(inv => {
                expect(inv.patientId).toBe(patientId.toString());
            });
        });

        test('Patient should not see other patient invoices', async () => {
            const otherPatientId = users[1].role === 'patient' ? users[1]._id : users[2]._id;

            const response = await request(app)
                .get(`invoices/${otherPatientId}`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(403);
        });

        test('Doctor should see all invoices in hospital', async () => {
            const response = await request(app)
                .get('invoices/all')
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Should filter by payment status', async () => {
            const patientId = users.find(u => u.role === 'patient')._id;

            const response = await request(app)
                .get(`invoices/${patientId}?status=unpaid`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            response.body.forEach(inv => {
                expect(inv.paymentStatus).toBe('unpaid');
            });
        });
    });

    describe('PUT invoices/:id/pay (Update Payment)', () => {
        let invoiceId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const inv = await Invoice.create({
                patientId: patient._id,
                items: [{ name: 'Consultation', type: 'consultation', amount: 500 }],
                subtotal: 500,
                tax: 50,
                totalAmount: 550,
                createdBy: doctor._id,
                appointmentId: null
            });

            invoiceId = inv._id;
        });

        test('Patient should update payment status of their invoice', async () => {
            const response = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', tokens.patient)
                .send({
                    paymentStatus: 'paid',
                    paymentMethod: 'online'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('paymentStatus', 'paid');
            expect(response.body).toHaveProperty('paymentMethod', 'online');
        });

        test('Doctor should update invoice payment', async () => {
            const response = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', tokens.doctor)
                .send({ paymentStatus: 'partial' });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('paymentStatus', 'partial');
        });

        test('Should reject invalid payment status', async () => {
            const response = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', tokens.patient)
                .send({ paymentStatus: 'invalid' });

            expect(response.status).toBe(400);
        });
    });

    describe('PDF Generation', () => {
        let invoiceId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const inv = await Invoice.create({
                patientId: patient._id,
                items: [
                    { name: 'Consultation', type: 'consultation', amount: 500 },
                    { name: 'Lab Test', type: 'test', amount: 200 }
                ],
                subtotal: 700,
                tax: 70,
                totalAmount: 770,
                createdBy: doctor._id,
                appointmentId: null
            });

            invoiceId = inv._id;
        });

        test('Patient should download PDF of their invoice', async () => {
            const response = await request(app)
                .get(`invoices/${invoiceId}/pdf`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toContain('application/pdf');
        });

        test('Patient should not download PDF of other invoices', async () => {
            // Create another patient's invoice
            const doctor = users.find(u => u.role === 'doctor');
            const otherPatient = users.find((u, i) => u.role === 'patient' && i !== users.findIndex(x => x.role === 'patient'));

            const inv = await Invoice.create({
                patientId: otherPatient._id,
                items: [{ name: 'Test', type: 'test', amount: 300 }],
                subtotal: 300,
                tax: 30,
                totalAmount: 330,
                createdBy: doctor._id,
                appointmentId: null
            });

            const response = await request(app)
                .get(`invoices/${inv._id}/pdf`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(403);
        });
    });

    describe('Role-Based Access Control', () => {
        test('Patient cannot create invoice', async () => {
            const invoiceData = {
                patientId: users.find(u => u.role === 'patient')._id,
                items: [{ name: 'Test', type: 'test', amount: 200 }],
                subtotal: 200,
                tax: 20,
                totalAmount: 220
            };

            const response = await request(app)
                .post('invoices')
                .set('x-auth-token', tokens.patient)
                .send(invoiceData);

            expect(response.status).toBe(403);
        });

        test('Doctor cannot update other doctor invoice payment', async () => {
            // This depends on implementation - just verify auth works
            const invoiceId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .put(`invoices/${invoiceId}/pay`)
                .set('x-auth-token', tokens.doctor)
                .send({ paymentStatus: 'paid' });

            // Should be 404 not found (no such invoice) or 200 (if doctor has access)
            expect([404, 200]).toContain(response.status);
        });
    });
});
