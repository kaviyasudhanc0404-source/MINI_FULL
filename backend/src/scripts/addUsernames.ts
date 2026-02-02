import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function addUsernames() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB\n');

    // Find all users without a username
    const users = await User.find({ username: { $exists: false } });
    console.log(`Found ${users.length} users without usernames\n`);

    for (const user of users) {
      // Generate username from email (part before @)
      const emailUsername = user.email.split('@')[0];
      let username = emailUsername;
      let counter = 1;

      // Check if username exists, if so, add a number
      while (await User.findOne({ username })) {
        username = `${emailUsername}${counter}`;
        counter++;
      }

      user.username = username;
      await user.save();
      console.log(`✅ Added username "${username}" for ${user.email} (${user.role})`);
    }

    console.log('\n✅ All usernames added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addUsernames();


