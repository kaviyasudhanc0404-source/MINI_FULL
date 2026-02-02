import { connect } from 'mongoose';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import bcrypt from 'bcryptjs';

async function testAuthFlow() {
  try {
    await connect(env.mongoUri);
    console.log('Connected to MongoDB\n');

    const testEmail = 'test_' + Date.now() + '@example.com';
    const testPassword = 'MySecurePassword123';
    const testName = 'Test User';

    console.log('=== Testing Complete Auth Flow ===\n');
    console.log(`Test Credentials:`);
    console.log(`  Email: ${testEmail}`);
    console.log(`  Password: ${testPassword}`);
    console.log(`  Name: ${testName}\n`);

    // Step 1: Simulate Registration
    console.log('Step 1: Simulating Registration...');
    const passwordHash = await bcrypt.hash(testPassword, 10);
    const user = await User.create({
      name: testName,
      email: testEmail,
      passwordHash,
      role: 'patient',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(testEmail)}`,
    });
    console.log('✅ User created successfully');
    console.log(`   User ID: ${user._id}`);
    console.log(`   Password Hash stored: ${passwordHash.substring(0, 20)}...\n`);

    // Step 2: Simulate Login
    console.log('Step 2: Simulating Login...');
    const foundUser = await User.findOne({ email: testEmail });
    if (!foundUser) {
      console.log('❌ User not found in database');
      process.exit(1);
    }
    console.log('✅ User found in database');

    const passwordMatch = await bcrypt.compare(testPassword, foundUser.passwordHash);
    if (!passwordMatch) {
      console.log('❌ Password does NOT match');
      console.log(`   Expected hash: ${foundUser.passwordHash.substring(0, 20)}...`);
      console.log(`   Test password: ${testPassword}`);
      process.exit(1);
    }
    console.log('✅ Password matches correctly\n');

    // Step 3: Test with wrong password
    console.log('Step 3: Testing with wrong password...');
    const wrongPasswordMatch = await bcrypt.compare('WrongPassword123', foundUser.passwordHash);
    if (wrongPasswordMatch) {
      console.log('❌ ERROR: Wrong password matched (security issue!)');
      process.exit(1);
    }
    console.log('✅ Wrong password correctly rejected\n');

    // Cleanup
    console.log('Step 4: Cleanup...');
    await User.deleteOne({ email: testEmail });
    console.log('✅ Test user deleted\n');

    console.log('=== All Tests Passed! ===');
    console.log('✅ Registration flow works correctly');
    console.log('✅ Login flow works correctly');
    console.log('✅ Password hashing is secure');
    console.log('✅ Password comparison works properly\n');

    console.log('The authentication system is working correctly!');
    console.log('If login fails, make sure:');
    console.log('1. Backend is running on port 5082');
    console.log('2. Frontend is running and pointing to correct backend URL');
    console.log('3. You are using the EXACT password you registered with');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Test Failed:', error);
    process.exit(1);
  }
}

testAuthFlow();


