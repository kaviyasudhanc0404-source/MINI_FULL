import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function setUsername() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB\n');

    const email = 'sudhanplayer4444@gmail.com';
    const newUsername = 'sudhanp1';

    // Check if username is already taken
    const existingUser = await User.findOne({ username: newUsername });
    if (existingUser && existingUser.email !== email) {
      console.log(`❌ Username "${newUsername}" is already taken by another user`);
      process.exit(1);
    }

    // Update the user's username
    const user = await User.findOneAndUpdate(
      { email },
      { username: newUsername },
      { new: true }
    ).select('-passwordHash');

    if (user) {
      console.log('✅ Username updated successfully!');
      console.log('  Name:', user.name);
      console.log('  Email:', user.email);
      console.log('  Username:', user.username);
      console.log('  Role:', user.role);
      console.log('\n✅ User can now login with username:', newUsername);
    } else {
      console.log('❌ User not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

setUsername();


