/**
 * Medical Records Tests
 * Tests for record creation, retrieval, image uploads, and authorization
 */

const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');
const { seedUsers } = require('./setup');

let app;
let server;
let tokens = {};

beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use('records', require('../routes/records'));
    server = app.listen(0);
});

afterAll(async () => {
    if (server) server.close();
});

describe('Medical Records API', () => {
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

    describe('POST records (Create Medical Record)', () => {
        const validRecord = {
            patientId: null, // Will be set
            disease: 'Hypertension',
            diagnosis: 'High blood pressure confirmed',
            treatment: 'Prescribed medication and lifestyle changes',
            recordType: 'consultation',
            symptoms: ['Headache', 'Dizziness'],
            notes: 'Follow up in 2 weeks'
        };

        test('Doctor should create medical record', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const recordData = {
                ...validRecord,
                patientId: patient._id,
                doctorId: doctor._id
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.doctor)
                .send(recordData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toHaveProperty('disease', 'Hypertension');
            expect(response.body).toHaveProperty('status', 'active');
        });

        test('Admin should create medical record', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const recordData = {
                ...validRecord,
                patientId: patient._id,
                doctorId: doctor._id
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.admin)
                .send(recordData);

            expect(response.status).toBe(201);
        });

        test('Patient should NOT create medical record', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const recordData = {
                ...validRecord,
                patientId: patient._id,
                doctorId: doctor._id
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.patient)
                .send(recordData);

            expect(response.status).toBe(403);
        });

        test('Should reject missing required fields', async () => {
            const recordData = {
                disease: 'Hypertension'
                // Missing diagnosis, patientId, etc.
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.doctor)
                .send(recordData);

            expect(response.status).toBe(400);
        });

        test('Should validate recordType enum', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const recordData = {
                ...validRecord,
                patientId: patient._id,
                recordType: 'invalid-type'
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.doctor)
                .send(recordData);

            expect(response.status).toBe(400);
        });

        test('Should store medications array', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const recordData = {
                ...validRecord,
                patientId: patient._id,
                medications: [
                    {
                        name: 'Lisinopril',
                        dosage: '10mg',
                        frequency: 'Once daily',
                        duration: '30 days'
                    },
                    {
                        name: 'Amlodipine',
                        dosage: '5mg',
                        frequency: 'Once daily',
                        duration: '30 days'
                    }
                ]
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.doctor)
                .send(recordData);

            expect(response.status).toBe(201);
            expect(response.body.medications.length).toBe(2);
            expect(response.body.medications[0]).toHaveProperty('name', 'Lisinopril');
        });
    });

    describe('GET records (List Records)', () => {
        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient1 = users.find((u, i) => u.role === 'patient' && i === users.findIndex(x => x.role === 'patient'));
            const patient2 = users.find((u, i) => u.role === 'patient' && i !== users.findIndex(x => x.role === 'patient'));

            // Create records
            await MedicalRecord.create([
                {
                    patientId: patient1._id,
                    doctorId: doctor._id,
                    disease: 'Diabetes',
                    diagnosis: 'Type 2 Diabetes Mellitus',
                    treatment: 'Metformin prescribed',
                    recordType: 'consultation',
                    status: 'active'
                },
                {
                    patientId: patient1._id,
                    doctorId: doctor._id,
                    disease: 'Hypertension',
                    diagnosis: 'Grade 1 Hypertension',
                    treatment: 'Lifestyle modification',
                    recordType: 'consultation',
                    status: 'active'
                },
                {
                    patientId: patient2._id,
                    doctorId: doctor._id,
                    disease: 'Thyroid',
                    diagnosis: 'Hypothyroidism',
                    treatment: 'Levothyroxine',
                    recordType: 'lab-result',
                    status: 'resolved'
                }
            ]);
        });

        test('Patient should see only their records', async () => {
            const response = await request(app)
                .get('records')
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
        });

        test('Doctor should see all their patient records', async () => {
            const response = await request(app)
                .get('records')
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Should filter by status', async () => {
            const response = await request(app)
                .get('records?status=active')
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            response.body.forEach(record => {
                expect(record.status).toBe('active');
            });
        });

        test('Should filter by recordType', async () => {
            const response = await request(app)
                .get('records?recordType=consultation')
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
            response.body.forEach(record => {
                expect(record.recordType).toBe('consultation');
            });
        });
    });

    describe('GET records/:id (Get Specific Record)', () => {
        let recordId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const record = await MedicalRecord.create({
                patientId: patient._id,
                doctorId: doctor._id,
                disease: 'Asthma',
                diagnosis: 'Persistent Asthma',
                treatment: 'Inhaler therapy',
                recordType: 'consultation'
            });

            recordId = record._id;
        });

        test('Patient should retrieve their own record', async () => {
            const response = await request(app)
                .get(`records/${recordId}`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('_id', recordId.toString());
        });

        test('Doctor should retrieve their record', async () => {
            const response = await request(app)
                .get(`records/${recordId}`)
                .set('x-auth-token', tokens.doctor);

            expect(response.status).toBe(200);
        });

        test('Should reject invalid record ID', async () => {
            const response = await request(app)
                .get('records/invalid-id')
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(400);
        });

        test('Should return 404 for non-existent record', async () => {
            const fakeId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`records/${fakeId}`)
                .set('x-auth-token', tokens.patient);

            expect(response.status).toBe(404);
        });
    });

    describe('PUT records/:id (Update Record)', () => {
        let recordId;

        beforeEach(async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');

            const record = await MedicalRecord.create({
                patientId: patient._id,
                doctorId: doctor._id,
                disease: 'Arthritis',
                diagnosis: 'Osteoarthritis',
                treatment: 'Pain management',
                recordType: 'consultation',
                status: 'active'
            });

            recordId = record._id;
        });

        test('Doctor should update record status', async () => {
            const response = await request(app)
                .put(`records/${recordId}`)
                .set('x-auth-token', tokens.doctor)
                .send({ status: 'resolved' });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'resolved');
        });

        test('Doctor should update record treatment', async () => {
            const response = await request(app)
                .put(`records/${recordId}`)
                .set('x-auth-token', tokens.doctor)
                .send({ treatment: 'Updated treatment plan' });

            expect(response.status).toBe(200);
            expect(response.body.treatment).toBe('Updated treatment plan');
        });

        test('Patient should NOT update medical record', async () => {
            const response = await request(app)
                .put(`records/${recordId}`)
                .set('x-auth-token', tokens.patient)
                .send({ status: 'resolved' });

            expect(response.status).toBe(403);
        });
    });

    describe('Follow Up Dates', () => {
        test('Should set follow-up date for ongoing cases', async () => {
            const doctor = users.find(u => u.role === 'doctor');
            const patient = users.find(u => u.role === 'patient');
            const followUpDate = new Date();
            followUpDate.setDate(followUpDate.getDate() + 14);

            const recordData = {
                patientId: patient._id,
                disease: 'Cancer',
                diagnosis: 'Stage 2 Lymphoma',
                treatment: 'Chemotherapy',
                followUpDate: followUpDate,
                recordType: 'consultation'
            };

            const response = await request(app)
                .post('records')
                .set('x-auth-token', tokens.doctor)
                .send(recordData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('followUpDate');
        });
    });
});
