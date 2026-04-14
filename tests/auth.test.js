/**
 * Authentication Tests
 * Tests for registration, login, token refresh, password reset, etc.
 */

const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const RegistrationRequest = require('../models/RegistrationRequest');
const { seedUsers } = require('./setup');

let app;
let server;

beforeAll(async () => {
    // Create Express app with minimal setup for testing
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Mount auth routes
    app.use('auth', require('../routes/auth'));

    server = app.listen(0); // Use port 0 to avoid conflicts
});

afterAll(async () => {
    if (server) {
        server.close();
    }
});

describe('Authentication Endpoints', () => {
    let generatedUsers;

    beforeEach(async () => {
        generatedUsers = await seedUsers(User);
    });

    describe('POST auth/register', () => {
        test('Should register a new patient successfully', async () => {
            const newPatient = {
                name: 'Alice Cooper',
                email: 'alice@test.com',
                password: 'password123',
                role: 'patient',
                bloodGroup: 'B+',
                phone: '9999999999'
            };

            const response = await request(app)
                .post('auth/register')
                .send(newPatient);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body).toHaveProperty('refreshToken');
            expect(response.body.user).toHaveProperty('email', newPatient.email);
            expect(response.body.user).toHaveProperty('role', 'patient');
            expect(response.body.user).toHaveProperty('patientId');

            // Verify patient ID format
            expect(response.body.user.patientId).toMatch(/^MED\d{6}$/);
        });

        test('Should reject patient registration with invalid email', async () => {
            const invalidPatient = {
                name: 'Invalid User',
                email: 'not-an-email',
                password: 'password123',
                role: 'patient'
            };

            const response = await request(app)
                .post('auth/register')
                .send(invalidPatient);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
            expect(response.body.errors.length).toBeGreaterThan(0);
        });

        test('Should reject patient registration with short password', async () => {
            const newPatient = {
                name: 'Bob User',
                email: 'bob@test.com',
                password: '123', // too short
                role: 'patient'
            };

            const response = await request(app)
                .post('auth/register')
                .send(newPatient);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
        });

        test('Should reject duplicate email registration', async () => {
            const newPatient = {
                name: 'Duplicate User',
                email: 'john@test.com', // Already exists from seed
                password: 'password123',
                role: 'patient'
            };

            const response = await request(app)
                .post('auth/register')
                .send(newPatient);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message', 'Email already registered');
        });

        test('Should create doctor registration request (not immediate user)', async () => {
            const newDoctor = {
                name: 'Dr. New Doctor',
                email: 'newdoctor@test.com',
                password: 'password123',
                role: 'doctor',
                specialization: 'Pediatrics',
                licenseNumber: 'LIC999'
            };

            const response = await request(app)
                .post('auth/register')
                .send(newDoctor);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('admin approval');

            // Verify RegistrationRequest was created, not User
            const regReq = await RegistrationRequest.findOne({ email: newDoctor.email });
            expect(regReq).toBeDefined();

            const user = await User.findOne({ email: newDoctor.email });
            expect(user).toBeNull();
        });

        test('Should reject doctor registration without specialization', async () => {
            const invalidDoctor = {
                name: 'Dr. Missing Spec',
                email: 'missing@test.com',
                password: 'password123',
                role: 'doctor',
                licenseNumber: 'LIC888'
            };

            const response = await request(app)
                .post('auth/register')
                .send(invalidDoctor);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Specialization');
        });

        test('Should reject missing required fields', async () => {
            const incomplete = {
                name: 'Incomplete User'
                // Missing email and password
            };

            const response = await request(app)
                .post('auth/register')
                .send(incomplete);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
        });
    });

    describe('POST auth/login', () => {
        test('Should login successfully with correct credentials', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'password123'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body).toHaveProperty('refreshToken');
            expect(response.body.user).toHaveProperty('role', 'patient');
        });

        test('Should reject login with incorrect password', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'wrongpassword'
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message');
        });

        test('Should reject login with non-existent email', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'nonexistent@test.com',
                    password: 'password123'
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message');
        });

        test('Should reject login with invalid email format', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'not-an-email',
                    password: 'password123'
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
        });

        test('Should return doctor correctly when logged in', async () => {
            const response = await request(app)
                .post('auth/login')
                .send({
                    email: 'doctor1@test.com',
                    password: 'password123'
                });

            expect(response.status).toBe(200);
            expect(response.body.user).toHaveProperty('role', 'doctor');
            expect(response.body.user).toHaveProperty('specialization', 'Cardiology');
        });
    });

    describe('POST auth/refresh-token', () => {
        test('Should refresh access token with valid refresh token', async () => {
            // First login
            const loginRes = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'password123'
                });

            const refreshToken = loginRes.body.refreshToken;

            // Now refresh
            const response = await request(app)
                .post('auth/refresh-token')
                .send({ refreshToken });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body).toHaveProperty('refreshToken');
        });

        test('Should reject invalid refresh token', async () => {
            const response = await request(app)
                .post('auth/refresh-token')
                .send({ refreshToken: 'invalid-token' });

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('message');
        });

        test('Should reject missing refresh token', async () => {
            const response = await request(app)
                .post('auth/refresh-token')
                .send({});

            expect(response.status).toBe(400);
        });
    });

    describe('JWT Token Validation', () => {
        test('Access token should expire after specified time', async () => {
            // This test verifies token structure and expiration claim
            const loginRes = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'password123'
                });

            const accessToken = loginRes.body.accessToken;

            // Decode without verification to check exp claim
            const decoded = JSON.parse(
                Buffer.from(accessToken.split('.')[1], 'base64').toString()
            );

            expect(decoded).toHaveProperty('exp');
            expect(decoded).toHaveProperty('userId');
            expect(decoded).toHaveProperty('role');
        });

        test('Refresh token should have different structure', async () => {
            const loginRes = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'password123'
                });

            const refreshToken = loginRes.body.refreshToken;
            const decoded = JSON.parse(
                Buffer.from(refreshToken.split('.')[1], 'base64').toString()
            );

            expect(decoded).toHaveProperty('type', 'refresh');
        });
    });

    describe('Password Reset Flow', () => {
        test('Should request password reset', async () => {
            const response = await request(app)
                .post('auth/forgot-password')
                .send({ email: 'john@test.com' });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('message');

            // Verify OTP was created
            const user = await User.findOne({ email: 'john@test.com' });
            expect(user.resetOTP).not.toBeNull();
        });

        test('Should verify OTP for password reset', async () => {
            // First request password reset
            await request(app)
                .post('auth/forgot-password')
                .send({ email: 'john@test.com' });

            const user = await User.findOne({ email: 'john@test.com' });
            const otp = user.resetOTP;

            // Verify OTP
            const response = await request(app)
                .post('auth/verify-otp')
                .send({
                    email: 'john@test.com',
                    otp: otp
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('message');
        });

        test('Should reset password with valid token', async () => {
            // Request reset
            await request(app)
                .post('auth/forgot-password')
                .send({ email: 'john@test.com' });

            const user = await User.findOne({ email: 'john@test.com' });
            const otp = user.resetOTP;

            // Verify OTP
            const verifyRes = await request(app)
                .post('auth/verify-otp')
                .send({
                    email: 'john@test.com',
                    otp: otp
                });

            const resetToken = verifyRes.body.resetToken;

            // Reset password
            const response = await request(app)
                .post('auth/reset-password')
                .send({
                    email: 'john@test.com',
                    resetToken: resetToken,
                    newPassword: 'newpassword123'
                });

            expect(response.status).toBe(200);

            // Verify can login with new password
            const loginRes = await request(app)
                .post('auth/login')
                .send({
                    email: 'john@test.com',
                    password: 'newpassword123'
                });

            expect(loginRes.status).toBe(200);
        });
    });
});
