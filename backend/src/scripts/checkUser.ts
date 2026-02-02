import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function checkUser() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB\n');

    // Find user by email
    const userByEmail = await User.findOne({ email: 'sudhanplayer4444@gmail.com' }).select('-passwordHash');
    if (userByEmail) {
      console.log('✅ User found:');
      console.log('  ID:', userByEmail._id);
      console.log('  Name:', userByEmail.name);
      console.log('  Email:', userByEmail.email);
      console.log('  Username:', userByEmail.username || '(NOT SET)');
      console.log('  Role:', userByEmail.role);
    } else {
      console.log('❌ User not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUser();


