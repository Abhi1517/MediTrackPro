const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Ward = require('../models/Ward');
const Bed = require('../models/Bed');

describe('Bed Management System', () => {
  let adminToken;
  let doctorToken;
  let patientId;
  let wardId;
  let bedId;

  beforeAll(async () => {
    // Create test users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });

    const doctor = await User.create({
      name: 'Doctor User',
      email: 'doctor@test.com',
      password: 'password123',
      role: 'doctor'
    });

    const patient = await User.create({
      name: 'Patient User',
      email: 'patient@test.com',
      password: 'password123',
      role: 'patient',
      patientId: 'P001'
    });

    patientId = patient._id;

    // Login to get tokens
    const adminLogin = await request(app)
      .post('auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });

    const doctorLogin = await request(app)
      .post('auth/login')
      .send({ email: 'doctor@test.com', password: 'password123' });

    adminToken = adminLogin.body.accessToken;
    doctorToken = doctorLogin.body.accessToken;
  });

  afterAll(async () => {
    // Clean up test data
    await User.deleteMany({});
    await Ward.deleteMany({});
    await Bed.deleteMany({});
    await mongoose.connection.close();
  });

  describe('Ward Management', () => {
    test('Admin can create a ward', async () => {
      const response = await request(app)
        .post('wards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'ICU',
          totalBeds: 10,
          description: 'Intensive Care Unit'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('ICU');
      expect(response.body.data.totalBeds).toBe(10);

      wardId = response.body.data._id;
    });

    test('Can get all wards', async () => {
      const response = await request(app)
        .get('wards')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('Can get ward statistics', async () => {
      const response = await request(app)
        .get('wards/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Bed Management', () => {
    test('Admin can create beds for a ward', async () => {
      const response = await request(app)
        .post('beds')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          wardId: wardId,
          bedNumbers: ['101', '102', '103']
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);

      bedId = response.body.data[0]._id;
    });

    test('Can get all beds', async () => {
      const response = await request(app)
        .get('beds')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      // Check that beds have populated ward and patient data
      const bed = response.body.data.find(b => b._id === bedId);
      expect(bed).toBeDefined();
      expect(bed.ward).toHaveProperty('name');
      expect(bed.status).toBe('available');
    });

    test('Can get bed statistics', async () => {
      const response = await request(app)
        .get('beds/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('available');
      expect(response.body.data).toHaveProperty('occupied');
      expect(response.body.data).toHaveProperty('cleaning');
    });

    test('Can get available patients', async () => {
      const response = await request(app)
        .get('beds/available-patients')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('Can assign patient to bed', async () => {
      const response = await request(app)
        .put(`beds/${bedId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ patientId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('assigned');
    });

    test('Cannot assign same patient to another bed', async () => {
      // Try to assign the same patient to another bed
      const beds = await Bed.find({ ward: wardId, status: 'available' });
      const anotherBedId = beds[0]._id;

      const response = await request(app)
        .put(`beds/${anotherBedId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ patientId });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already assigned');
    });

    test('Can discharge patient from bed', async () => {
      const response = await request(app)
        .put(`beds/${bedId}/discharge`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('discharged');
    });

    test('Can mark bed as clean', async () => {
      const response = await request(app)
        .put(`beds/${bedId}/clean`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('available');
    });
  });

  describe('Authorization Tests', () => {
    test('Non-admin cannot create ward', async () => {
      const response = await request(app)
        .post('wards')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          name: 'Test Ward',
          totalBeds: 5
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    test('Non-admin cannot create beds', async () => {
      const response = await request(app)
        .post('beds')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          wardId: wardId,
          bedNumbers: ['201']
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Validation Tests', () => {
    test('Ward creation validation', async () => {
      const response = await request(app)
        .post('wards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Invalid Ward',
          totalBeds: 150 // Exceeds max limit
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Bed creation validation', async () => {
      const response = await request(app)
        .post('beds')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          wardId: 'invalid-id',
          bedNumbers: []
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});