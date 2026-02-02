import mongoose from 'mongoose';
import { User } from '../models/User.js';

const fixEmail = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/careai');
    console.log('Connected to MongoDB');

    // Find the doctor user
    const user = await User.findOne({ username: 'sudhand1' });
    
    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('Current email:', user.email);
    
    // Update to correct email
    user.email = 'kaviyasudhanc.23aid@kongu.edu';
    await user.save();
    
    console.log('✅ Email updated to:', user.email);
    console.log('You can now login with:');
    console.log('  Email:', user.email);
    console.log('  Username:', user.username);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

fixEmail();


