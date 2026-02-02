import bcrypt from 'bcryptjs';
import { connect } from 'mongoose';
import { User } from './src/models/User';

async function testLogin() {
  try {
    await connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB\n');

    const email = 'sudhanp1@gmail.com';
    const password = 'sudhan@123';

    const user = await User.findOne({ email, role: 'patient' });
    
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log(`Found user: ${user.name} (${user.email})`);
    console.log(`Role: ${user.role}`);
    console.log(`Has password hash: ${!!user.passwordHash}\n`);

    const isValid = await bcrypt.compare(password, user.passwordHash);
    
    if (isValid) {
      console.log('✅ Password is CORRECT - Login should work!');
    } else {
      console.log('❌ Password is INCORRECT');
      console.log('\nThe password for this account is NOT "sudhan@123"');
      console.log('You need to either:');
      console.log('1. Remember the password you used during registration');
      console.log('2. Ask me to reset the password to "sudhan@123"');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testLogin();
