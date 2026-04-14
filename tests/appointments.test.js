/**
 * Appointments API Tests
 * Tests for appointment booking, status updates, cancellation, and double-booking prevention
 */

const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { seedUsers } = require('./setup');

let app;
let server;
let tokens = {}; // Store tokens by role

beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use('appointments', require('../routes/appointments'));
    server = app.listen(0);
});

afterAll(async () => {
    if (server) server.close();
});

describe('Appointments API', () => {
    let users;

    beforeEach(async () => {
        users = await seedUsers(User);

        // Generate tokens for each user type
        users.forEach(user => {
            tokens[user.role] = jwt.sign(
                { userId: user._id, role: user.role, hospitalId: user.hospitalId },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );
        });
    });

    describe('POST appointments (Book Appointment)', () => {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 7);

        test('Patient should book appointment successfully', async () => {
            const appointmentData = {
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: futureDate,
                timeSlot: '10:00 AM',
                reason: 'General Checkup'
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(appointmentData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toHaveProperty('status', 'pending');
            expect(response.body).toHaveProperty('patientId');
        });

        test('Receptionist should book appointment for patient', async () => {
            const appointmentData = {
                patientId: users.find(u => u.role === 'patient')._id,
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: futureDate,
                timeSlot: '11:00 AM',
                reason: 'Routine Checkup'
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.receptionist)
                .send(appointmentData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
        });

        test('Should reject appointment without required fields', async () => {
            const incomplete = {
                doctorId: users.find(u => u.role === 'doctor')._id
                // Missing date and timeSlot
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(incomplete);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
        });

        test('Should prevent double booking for same doctor and time slot', async () => {
            const appointmentData = {
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: futureDate,
                timeSlot: '02:00 PM',
                reason: 'Checkup'
            };

            // Book first appointment
            const response1 = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(appointmentData);

            expect(response1.status).toBe(201);

            // Try to book same slot for same doctor
            const response2 = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(appointmentData);

            expect(response2.status).toBe(400);
            expect(response2.body).toHaveProperty('message');
            expect(response2.body.message).toContain('already booked');
        });

        test('Doctor should not book appointments for themselves', async () => {
            const doctorUser = users.find(u => u.role === 'doctor');
            const appointmentData = {
                doctorId: doctorUser._id,
                date: futureDate,
                timeSlot: '03:00 PM',
                reason: 'Self appointment'
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.doctor)
                .send(appointmentData);

            expect(response.status).toBe(400);
        });

        test('Should require authentication', async () => {
            const appointmentData = {
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: futureDate,
                timeSlot: '04:00 PM'
            };

            const response = await request(app)
                .post('appointments')
                .send(appointmentData);

            expect(response.status).toBe(401);
        });
    });

    describe('GET appointments (List Appointments)', () => {
        beforeEach(async () => {
            // Create some test appointments
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            await Appointment.create([
                {
                    patientId: patient._id,
                    doctorId: doctor._id,
                    date: new Date(Date.now() + 86400000),
                    timeSlot: '10:00 AM',
                    status: 'pending'
                },
                {
                    patientId: patient._id,
                    doctorId: doctor._id,
                    date: new Date(Date.now() + 172800000),
                    timeSlot: '02:00 PM',
                    status: 'confirmed'
                }
            ]);
        });

        test('Patient should see only their appointments', async () => {
            const response = await request(app)
                .get('appointments')
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);

            // All appointments should belong to this patient
            const patientId = users.find(u => u.role === 'patient')._id.toString();
            response.body.forEach(apt => {
                expect(apt.patientId).toBe(patientId);
            });
        });

        test('Doctor should see only their appointments', async () => {
            const response = await request(app)
                .get('appointments')
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Admin should see all appointments', async () => {
            const response = await request(app)
                .get('appointments')
                .set('x-auth-token', tokens.admin);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    describe('PUT appointments/:id (Update Appointment)', () => {
        let appointmentId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const apt = await Appointment.create({
                patientId: patient._id,
                doctorId: doctor._id,
                date: new Date(Date.now() + 86400000),
                timeSlot: '10:00 AM',
                status: 'pending'
            });

            appointmentId = apt._id;
        });

        test('Doctor should update appointment status', async () => {
            const response = await request(app)
                .put(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.doctor)
                .send({ status: 'confirmed' });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'confirmed');
        });

        test('Patient should not update appointment status', async () => {
            const response = await request(app)
                .put(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.patient)
                .send({ status: 'confirmed' });

            expect(response.status).toBe(403);
        });

        test('Should reject invalid status update', async () => {
            const response = await request(app)
                .put(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.doctor)
                .send({ status: 'invalid-status' });

            expect(response.status).toBe(400);
        });
    });

    describe('DELETE appointments/:id (Cancel Appointment)', () => {
        let appointmentId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const apt = await Appointment.create({
                patientId: patient._id,
                doctorId: doctor._id,
                date: new Date(Date.now() + 86400000),
                timeSlot: '10:00 AM',
                status: 'pending'
            });

            appointmentId = apt._id;
        });

        test('Patient should cancel their own appointment', async () => {
            const response = await request(app)
                .delete(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);

            // Verify deleted
            const apt = await Appointment.findById(appointmentId);
            expect(apt).toBeNull();
        });

        test('Doctor should cancel appointments', async () => {
            const response = await request(app)
                .delete(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
        });

        test('Admin should cancel any appointment', async () => {
            const response = await request(app)
                .delete(`appointments/${appointmentId}`)
                .set('x-auth-token', tokens.admin);

            expect(response.status).toBe(200);
        });

        test('Should reject invalid appointment ID', async () => {
            const response = await request(app)
                .delete(`appointments/invalid-id`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(400);
        });
    });

    describe('Date and Time Validation', () => {
        test('Should reject past appointment dates', async () => {
            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);

            const appointmentData = {
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: pastDate,
                timeSlot: '10:00 AM'
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(appointmentData);

            expect(response.status).toBe(400);
        });

        test('Should accept future dates', async () => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 7);

            const appointmentData = {
                doctorId: users.find(u => u.role === 'doctor')._id,
                date: futureDate,
                timeSlot: '10:00 AM'
            };

            const response = await request(app)
                .post('appointments')
                .set('x-auth-token', tokens.patient)
                .send(appointmentData);

            expect(response.status).toBe(201);
        });
    });
});
