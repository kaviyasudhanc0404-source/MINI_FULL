import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { notifyNewDoctorRegistration, notifyNewPatientRegistration, notifyPatientProfileCompletion } from '../services/notificationService.js';
import firebaseAdmin from '../lib/firebaseAdmin.js';

const router = Router();

router.post('/signup', async (req, res) => {
  try {
    const { name, email, username, password, role, specialization, experience, fee } = req.body;
    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const existing = await User.findOne({ 
      $or: [
        { email },
        { username }
      ]
    });
    if (existing) {
      if (existing.email === email) return res.status(409).json({ message: 'Email already registered' });
      if (existing.username === username) return res.status(409).json({ message: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name || username,
      email,
      username,
      passwordHash,
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
    });

    if (role === 'doctor') {
      await Doctor.create({
        user: user._id,
        specialization: specialization || '', // Don't set default - let doctor choose
        experience: experience ? Number(experience) : undefined,
        fee: fee ? Number(fee) : undefined,
        rating: 4.5,
        isApproved: false,
        profileCompleted: false
      });
      
      // Notify admins about new doctor registration
      notifyNewDoctorRegistration(user.name, user.id, user.email);
    } else if (role === 'patient') {
      // Notify admins about new patient registration
      notifyNewPatientRegistration(user.name, user.id, user.email);
      
      // Notify the patient to complete their profile
      notifyPatientProfileCompletion(user.id, user.name);
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, { expiresIn: '7d' });
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    // Allow login with either email or username
    const user = await User.findOne({
      $or: [
        { email: email },
        { username: email }
      ]
    });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    // Allow admins to login with any role selection (hidden admin feature)
    // Non-admin users must match their actual role
    if (role && user.role !== role && user.role !== 'admin') {
      return res.status(401).json({ message: 'Invalid role' });
    }
    
    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({ message: 'Your account has been blocked. Please contact administrator.' });
    }
    
    // If user is a doctor, check if doctor profile is blocked
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: user._id });
      if (doctor && doctor.isBlocked) {
        return res.status(403).json({ message: 'Your account has been blocked. Please contact administrator.' });
      }
    }
    
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, { expiresIn: '7d' });
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        superAdmin: user.superAdmin || false,
        avatar: user.avatar,
        phone: user.phone,
        createdAt: user.createdAt
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// Google Sign-in / Sign-up using Firebase ID token
router.post('/google', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    
    if (!idToken) {
      return res.status(400).json({ message: 'Missing ID token' });
    }

    if (!firebaseAdmin || !firebaseAdmin.auth) {
      return res.status(500).json({ 
        message: 'Firebase Admin not configured on server. Please contact administrator.' 
      });
    }

    // Verify the Firebase ID token
    const decoded = await firebaseAdmin.auth().verifyIdToken(idToken);
    const email = decoded.email;
    const name = decoded.name || (email ? email.split('@')[0] : 'User');
    const picture = decoded.picture;

    if (!email) {
      return res.status(400).json({ message: 'Email not provided by Google' });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Generate unique username from name/email
      let baseUsername = (name || email.split('@')[0]).replace(/\s+/g, '').toLowerCase();
      let username = baseUsername;
      let suffix = 0;
      
      while (await User.findOne({ username })) {
        suffix += 1;
        username = `${baseUsername}${suffix}`;
      }

      const role = req.body.role || 'patient';

      // Create new user
      user = await User.create({
        name,
        email,
        username,
        passwordHash: '', // No password for Google users
        role,
        avatar: picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
      });

      // If doctor, create doctor profile
      if (role === 'doctor') {
        await Doctor.create({
          user: user._id,
          specialization: '',
          rating: 4.5,
          isApproved: false,
          profileCompleted: false,
        });
        notifyNewDoctorRegistration(user.name, user.id, user.email);
      } else if (role === 'patient') {
        notifyNewPatientRegistration(user.name, user.id, user.email);
        notifyPatientProfileCompletion(user.id, user.name);
      }
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({ 
        message: 'Your account has been blocked. Please contact administrator.' 
      });
    }

    // If doctor, check if doctor profile is blocked
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: user._id });
      if (doctor && doctor.isBlocked) {
        return res.status(403).json({ 
          message: 'Your account has been blocked. Please contact administrator.' 
        });
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      env.jwtSecret,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        superAdmin: user.superAdmin || false,
        avatar: user.avatar,
        phone: user.phone,
        createdAt: user.createdAt,
      },
      isNewUser,
    });
  } catch (err: any) {
    console.error('Google auth error:', err);
    if (err.code === 'auth/id-token-expired') {
      return res.status(401).json({ message: 'Token expired. Please try again.' });
    }
    if (err.code === 'auth/argument-error') {
      return res.status(401).json({ message: 'Invalid token format.' });
    }
    return res.status(401).json({ message: 'Invalid ID token' });
  }
});

// Get current user profile
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth!.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Return user with all profile fields
    const userResponse = {
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      superAdmin: user.superAdmin || false,
      phone: user.phone,
      avatar: user.avatar,
      dateOfBirth: user.dateOfBirth,
      address: user.address,
      bloodType: user.bloodType,
      allergies: user.allergies,
      emergencyContact: user.emergencyContact,
      gender: user.gender,
      createdAt: user.createdAt
    };
    
    res.json({ user: userResponse });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, username, phone, dateOfBirth, address, bloodType, allergies, emergencyContact, avatar, email, gender } = req.body;
    
    const updateData: any = { 
      name, 
      phone, 
      dateOfBirth, 
      address,
      bloodType,
      allergies,
      emergencyContact,
      gender
    };
    
    // Only update avatar if it's provided (even if empty string to allow removal)
    if (avatar !== undefined) {
      updateData.avatar = avatar;
    }
    
    // Allow email update
    if (email !== undefined) {
      // Check if email is already in use by another user
      const existingUser = await User.findOne({ email, _id: { $ne: req.auth!.userId } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      updateData.email = email;
    }
    
    // Allow username update
    if (username !== undefined && username !== '') {
      // Check if username is already in use by another user
      const existingUser = await User.findOne({ username, _id: { $ne: req.auth!.userId } });
      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      updateData.username = username;
    }
    
    const user = await User.findByIdAndUpdate(
      req.auth!.userId,
      updateData,
      { new: true }
    ).select('-passwordHash');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user, message: 'Profile updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// Change password
router.put('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    
    const user = await User.findById(req.auth!.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    
    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = newPasswordHash;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;




