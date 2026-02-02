import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function resetPassword() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    const updates = [
      { email: 'sudhanp@gmail.com', newPassword: 'sudhan@12', role: 'patient' },
      { email: 'sudhana1@gmail.com', newPassword: 'sudhan@123', role: 'admin' },
    ];

    for (const { email, newPassword, role } of updates) {
      const user = await User.findOne({ email });
      
      if (user) {
        const passwordHash = await bcrypt.hash(newPassword, 10);
        user.passwordHash = passwordHash;
        await user.save();
        console.log(`✅ Updated password for ${role}: ${email}`);
      } else {
        console.log(`❌ User not found: ${email}`);
      }
    }

    // Also show any doctor accounts
    const doctors = await User.find({ role: 'doctor' }, 'email name');
    if (doctors.length > 0) {
      console.log('\n📋 Doctor accounts found:');
      doctors.forEach(doc => {
        console.log(`  - ${doc.email} (${doc.name})`);
      });
      console.log('\nIf you need to reset a doctor password, add it to the script.');
    }

    console.log('\n✅ Password reset complete! You can now login with the updated passwords.');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

resetPassword();


