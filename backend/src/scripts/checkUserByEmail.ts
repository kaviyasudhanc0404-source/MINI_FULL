import { User } from '../models/User.js';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

async function checkUser() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log('Connected to MongoDB');
    
    const oldEmail = 'sudhand1@gmail.com';
    const newEmail = 'kaviyasudhanc.23aid@kongu.edu';
    
    console.log('\n🔍 Searching for users...\n');
    
    const oldUser = await User.findOne({ email: oldEmail });
    console.log(`Old email (${oldEmail}):`, oldUser ? '✅ Found' : '❌ Not found');
    if (oldUser) {
      console.log('  Username:', oldUser.username);
      console.log('  Role:', oldUser.role);
    }
    
    const newUser = await User.findOne({ email: newEmail });
    console.log(`\nNew email (${newEmail}):`, newUser ? '✅ Found' : '❌ Not found');
    if (newUser) {
      console.log('  Username:', newUser.username);
      console.log('  Role:', newUser.role);
    }
    
    // Check by username
    const byUsername = await User.findOne({ username: 'sudhand1' });
    console.log('\n\nUser with username "sudhand1":');
    if (byUsername) {
      console.log('  Current email:', byUsername.email);
      console.log('  Role:', byUsername.role);
    } else {
      console.log('  ❌ Not found');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUser();


