import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { User } from './src/models/User';

dotenv.config({ path: '.env' });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pharmalink';

const seedAdmin = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGO_URI);
    
    const email = 'admin@pharmalink.dz';
    const existingAdmin = await User.findOne({ email });
    
    if (existingAdmin) {
      console.log('Admin user already exists!');
    } else {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const admin = new User({
        fullName: 'Admin User',
        email,
        password: hashedPassword,
        phone: '+213600000000',
        role: 'admin',
        isActive: true,
      });
      
      await admin.save();
      console.log('Admin user created successfully!');
      console.log('Email:', email);
      console.log('Password: admin123');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

seedAdmin();
