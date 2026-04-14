const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');


dotenv.config();

const User = require('./models/User');

async function createadmin() {
    try {

        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meditrack', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✓ MongoDB connected');

        const existingAdmin = await User.findOne({ email: 'admin@gmail.com' });
        if (existingAdmin) {
            console.log('✗ Admin account already exists with email: admin@gmail.com');
            process.exit(0);
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);


        const admin = new User({
            name: 'System Admin',
            email: 'admin@gmail.com',
            password: 'admin123', // Let mongoose pre-save hook hash it
            role: 'admin',
            status: 'approved'
        });


        await admin.save();
        console.log('✓ Admin account created successfully');


        await mongoose.connection.close();
        console.log('✓ MongoDB connection closed');
        process.exit(0);

    } catch (error) {
        console.error('Error creating admin account:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}


createadmin();





