const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');

async function run() {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meditrack';
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to DB');

    const adminEmail = 'dev_admin@example.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
        admin = new User({
            name: 'Dev Admin',
            email: adminEmail,
            password: 'password123',
            role: 'admin',
            status: 'approved',
            hospitalId: process.env.TEST_HOSPITAL_ID || undefined
        });
        await admin.save();
        console.log('Admin created:', admin._id.toString());
    } else {
        console.log('Admin exists:', admin._id.toString());
    }

    const patientEmail = 'dev_patient@example.com';
    let patient = await User.findOne({ email: patientEmail });
    if (!patient) {
        // generate patientId
        const patientCount = await User.countDocuments({ role: 'patient' });
        const patientId = `MED${String(patientCount + 1).padStart(6, '0')}`;
        patient = new User({
            name: 'Dev Patient',
            email: patientEmail,
            password: 'password123',
            role: 'patient',
            status: 'approved',
            patientId,
            hospitalId: process.env.TEST_HOSPITAL_ID || undefined
        });
        await patient.save();
        console.log('Patient created:', patient._id.toString());
    } else {
        console.log('Patient exists:', patient._id.toString());
    }

    mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
