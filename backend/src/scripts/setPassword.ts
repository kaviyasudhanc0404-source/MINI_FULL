import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function setSpecificPassword() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    const email = 'sudhanp1@gmail.com';
    const newPassword = 'sudhan@123';

    const user = await User.findOne({ email });
    
    if (!user) {
      console.log(`❌ User ${email} not found`);
      process.exit(1);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    await user.save();

    console.log(`✅ Password updated for ${email}`);
    console.log(`   New password: ${newPassword}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Name: ${user.name}\n`);

    // Test the password immediately
    const testMatch = await bcrypt.compare(newPassword, user.passwordHash);
    if (testMatch) {
      console.log('✅ Password verification successful!');
      console.log('\nYou can now login with:');
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${newPassword}`);
      console.log(`   Role: ${user.role}`);
    } else {
      console.log('❌ Password verification failed - something went wrong');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

setSpecificPassword();


