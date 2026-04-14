/**
 * Jest Setup File
 * Manages:
 * - MongoDB Memory Server connection
 * - Database seeding
 * - Global test utilities
 * - Environment variables
 */

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

/**
 * Connect to MongoDB Memory Server before all tests
 */
beforeAll(async () => {
    // Start MongoDB Memory Server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Connect Mongoose
    await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });

    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
    process.env.RAZORPAY_KEY_ID = 'test-key-id';
    process.env.RAZORPAY_KEY_SECRET = 'test-key-secret';
});

/**
 * Clear database between tests to ensure isolation
 */
beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        const collection = collections[key];
        await collection.deleteMany({});
    }
});

/**
 * Disconnect and close MongoDB Memory Server after all tests
 */
afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
});

/**
 * Seed test users
 */
const seedUsers = async (User) => {
    const patients = [
        {
            name: 'John Doe',
            email: 'john@test.com',
            password: 'password123',
            role: 'patient',
            status: 'approved',
            patientId: 'MED000001',
            bloodGroup: 'O+',
            phone: '9876543210'
        },
        {
            name: 'Jane Smith',
            email: 'jane@test.com',
            password: 'password123',
            role: 'patient',
            status: 'approved',
            patientId: 'MED000002',
            bloodGroup: 'A+'
        }
    ];

    const doctors = [
        {
            name: 'Dr. Rajesh Kumar',
            email: 'doctor1@test.com',
            password: 'password123',
            role: 'doctor',
            status: 'approved',
            specialization: 'Cardiology',
            licenseNumber: 'LIC001'
        },
        {
            name: 'Dr. Priya Sharma',
            email: 'doctor2@test.com',
            password: 'password123',
            role: 'doctor',
            status: 'approved',
            specialization: 'Neurology',
            licenseNumber: 'LIC002'
        }
    ];

    const admin = {
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin',
        status: 'approved'
    };

    const receptionist = {
        name: 'Receptionist User',
        email: 'receptionist@test.com',
        password: 'password123',
        role: 'receptionist',
        status: 'approved'
    };

    const allUsers = [...patients, ...doctors, admin, receptionist];
    return await User.insertMany(allUsers);
};

module.exports = {
    seedUsers,
    mongoServer
};
