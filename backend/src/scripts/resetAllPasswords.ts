import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function resetAllPasswords() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    // Get all users
    const allUsers = await User.find({}, 'email role name');
    console.log('All users in database:');
    allUsers.forEach(u => {
      console.log(`  - ${u.email} (${u.role}) - ${u.name}`);
    });

    console.log('\n--- Resetting passwords ---\n');

    // Reset password for all users to a simple default
    const defaultPassword = 'password';
    
    for (const user of allUsers) {
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      user.passwordHash = passwordHash;
      await user.save();
      console.log(`✅ Reset password for ${user.email} (${user.role}) to: ${defaultPassword}`);
    }

    console.log('\n✅ All passwords have been reset to: password');
    console.log('\nYou can now login with:');
    console.log('- Any email from the list above');
    console.log('- Password: password');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

resetAllPasswords();


