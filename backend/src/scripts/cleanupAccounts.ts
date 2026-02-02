import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function cleanupAndSetPasswords() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    const keepAccounts = ['sudhanp1@gmail.com', 'sudhana1@gmail.com'];
    
    // Get all users
    const allUsers = await User.find({});
    console.log(`Found ${allUsers.length} total users\n`);

    // Delete users not in the keep list
    console.log('Deleting accounts...');
    let deletedCount = 0;
    for (const user of allUsers) {
      if (!keepAccounts.includes(user.email)) {
        // If it's a doctor, delete their doctor profile too
        if (user.role === 'doctor') {
          await Doctor.deleteOne({ user: user._id });
        }
        await User.deleteOne({ _id: user._id });
        console.log(`✅ Deleted: ${user.email} (${user.role})`);
        deletedCount++;
      }
    }
    console.log(`\nDeleted ${deletedCount} accounts\n`);

    // Set passwords for the kept accounts
    console.log('Setting passwords for kept accounts...\n');

    // 1. sudhanp1@gmail.com - patient
    const patient = await User.findOne({ email: 'sudhanp1@gmail.com' });
    if (patient) {
      const patientHash = await bcrypt.hash('sudhan@123', 10);
      patient.passwordHash = patientHash;
      await patient.save();
      console.log('✅ sudhanp1@gmail.com (Patient)');
      console.log('   Password: sudhan@123');
      console.log('   Role: patient\n');
    } else {
      console.log('❌ sudhanp1@gmail.com not found\n');
    }

    // 2. sudhana1@gmail.com - admin
    const admin = await User.findOne({ email: 'sudhana1@gmail.com' });
    if (admin) {
      const adminHash = await bcrypt.hash('sudhan@123', 10);
      admin.passwordHash = adminHash;
      await admin.save();
      console.log('✅ sudhana1@gmail.com (Admin)');
      console.log('   Password: sudhan@123');
      console.log('   Role: admin\n');
    } else {
      console.log('❌ sudhana1@gmail.com not found\n');
    }

    // Final summary
    console.log('=== Cleanup Complete ===\n');
    const remainingUsers = await User.find({});
    console.log(`Remaining accounts: ${remainingUsers.length}`);
    remainingUsers.forEach(u => {
      console.log(`  - ${u.email} (${u.role})`);
    });

    console.log('\n✅ You can now login with:');
    console.log('   Patient: sudhanp1@gmail.com / sudhan@123');
    console.log('   Admin: sudhana1@gmail.com / sudhan@123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanupAndSetPasswords();


