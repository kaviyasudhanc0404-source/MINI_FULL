import { User } from '../models/User.js';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

async function fixEmail() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log('Connected to MongoDB');
    
    const result = await User.findOneAndUpdate(
      { username: 'sudhand1' },
      { email: 'kaviyasudhanc.23aid@kongu.edu' },
      { new: true }
    );
    
    if (result) {
      console.log('\n✅ Email updated successfully!');
      console.log('Username:', result.username);
      console.log('New email:', result.email);
      console.log('\nYou can now login with:');
      console.log('  Email: kaviyasudhanc.23aid@kongu.edu');
      console.log('  OR');
      console.log('  Username: sudhand1');
    } else {
      console.log('❌ User not found');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixEmail();


