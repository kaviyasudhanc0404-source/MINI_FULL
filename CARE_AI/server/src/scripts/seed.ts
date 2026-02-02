import { connectToDatabase } from '../lib/db';
import { env } from '../config/env';
import { User } from '../models/User';
import { Doctor } from '../models/Doctor';
import bcrypt from 'bcryptjs';

async function run() {
  await connectToDatabase(env.mongoUri);

  const doctorsSeed = [
    { name: 'Dr. Sarah Johnson', email: 'sarah@example.com', specialization: 'Dermatology', experience: 8, fee: 10000, rating: 4.9 },
    { name: 'Dr. Michael Chen', email: 'michael@example.com', specialization: 'Cardiology', experience: 12, fee: 12500, rating: 4.8 },
    { name: 'Dr. Emily Davis', email: 'emily@example.com', specialization: 'General Medicine', experience: 6, fee: 8000, rating: 4.7 },
  ];

  for (const d of doctorsSeed) {
    const existing = await User.findOne({ email: d.email });
    if (existing) continue;
    const passwordHash = await bcrypt.hash('password', 10);
    const user = await User.create({
      name: d.name,
      email: d.email,
      passwordHash,
      role: 'doctor',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(d.email)}`,
    });
    await Doctor.create({
      user: user._id,
      specialization: d.specialization,
      experience: d.experience,
      fee: d.fee,
      rating: d.rating,
    });
  }
  // eslint-disable-next-line no-console
  console.log('Seed complete');
  process.exit(0);
}

run().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});


