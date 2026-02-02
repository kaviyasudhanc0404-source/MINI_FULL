import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function testLogin() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    // Test the patient account from the screenshot
    const email = 'sudhanp@gmail.com';
    const password = 'sudhan@12';

    const user = await User.findOne({ email });
    
    if (!user) {
      console.log(`❌ User with email "${email}" NOT FOUND in database`);
      
      // Show all users in database
      const allUsers = await User.find({}, 'email role name');
      console.log('\nAll users in database:');
      allUsers.forEach(u => {
        console.log(`  - ${u.email} (${u.role}) - ${u.name}`);
      });
    } else {
      console.log('✅ User found:');
      console.log('  Email:', user.email);
      console.log('  Role:', user.role);
      console.log('  Name:', user.name);
      
      // Test password
      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      console.log(`\n  Password test ("${password}"):`, passwordMatch ? '✅ MATCHES' : '❌ DOES NOT MATCH');
      
      if (!passwordMatch) {
        console.log('\n⚠️  The password in the database does not match what you entered.');
        console.log('   This could mean:');
        console.log('   1. You registered with a different password');
        console.log('   2. There was an error during registration');
      }
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testLogin();


