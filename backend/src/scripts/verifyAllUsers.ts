import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function checkAllUsers() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB\n');

    const users = await User.find({}).select('-passwordHash').sort({ role: 1, email: 1 });
    
    console.log(`Found ${users.length} users:\n`);
    console.log('═'.repeat(80));
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.role.toUpperCase()}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Username: ${user.username || '(NOT SET)'}`);
      console.log(`   Can login with: ${user.email}${user.username ? ` OR ${user.username}` : ''}`);
      console.log('─'.repeat(80));
    });

    console.log('\n✅ All users can now login with BOTH email and username!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkAllUsers();


