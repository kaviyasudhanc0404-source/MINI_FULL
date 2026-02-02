import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function checkAdmin() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB');

    const admin = await User.findOne({ email: 'sudhana1@gmail.com' });
    
    if (!admin) {
      console.log('❌ Admin user NOT FOUND in database');
      process.exit(1);
    }

    console.log('\n✅ Admin user found:');
    console.log('Email:', admin.email);
    console.log('Role:', admin.role);
    console.log('Name:', admin.name);
    console.log('Has password hash:', !!admin.passwordHash);
    
    // Test password
    const testPassword = 'sudhan@123';
    const passwordMatch = await bcrypt.compare(testPassword, admin.passwordHash);
    console.log('\nPassword test (sudhan@123):', passwordMatch ? '✅ MATCHES' : '❌ DOES NOT MATCH');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkAdmin();


