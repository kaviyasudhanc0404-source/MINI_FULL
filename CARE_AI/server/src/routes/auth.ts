import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Doctor } from '../models/Doctor';
import { env } from '../config/env';

const router = Router();

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role, specialization, experience, fee } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      specialization: role === 'doctor' ? (specialization || 'General Medicine') : undefined,
      experience: role === 'doctor' ? Number(experience) || 0 : undefined,
      fee: role === 'doctor' ? Number(fee) || 0 : undefined,
    });

    if (role === 'doctor') {
      await Doctor.create({
        user: user._id,
        specialization: specialization || 'General Medicine',
        experience: Number(experience) || 0,
        fee: Number(fee) || 0,
        rating: 4.5,
      });
    }

    const token = jwt.sign({ userId: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: '7d' });
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        specialization: user.specialization,
        experience: user.experience,
        fee: user.fee,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    if (role && user.role !== role) return res.status(401).json({ message: 'Invalid role' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: '7d' });
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        specialization: user.specialization,
        experience: user.experience,
        fee: user.fee,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;


