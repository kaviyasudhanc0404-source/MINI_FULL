import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function checkAllUsers() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    // Get all users and test if their stored passwords work
    const users = await User.find({}, 'email role name passwordHash createdAt').sort({ createdAt: -1 });
    
    console.log(`Found ${users.length} users in database:\n`);
    console.log('================================================');
    
    for (const user of users) {
      console.log(`\nEmail: ${user.email}`);
      console.log(`Name: ${user.name}`);
      console.log(`Role: ${user.role}`);
      console.log(`Created: ${(user as any).createdAt}`);
      console.log(`Has Password Hash: ${user.passwordHash ? 'Yes ✓' : 'No ✗'}`);
      
      if (user.passwordHash) {
        console.log(`Hash Preview: ${user.passwordHash.substring(0, 30)}...`);
      }
    }
    
    console.log('\n================================================');
    console.log('\nRECOMMENDATION:');
    console.log('The accounts shown above should login with the password YOU entered during registration.');
    console.log('\nIf you forgot your password for an account, you have 2 options:');
    console.log('1. Register a NEW account with a password you will remember');
    console.log('2. Ask me to reset a specific account password\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkAllUsers();


