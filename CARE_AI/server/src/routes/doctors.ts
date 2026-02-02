import { Router } from 'express';
import { Doctor } from '../models/Doctor';
import { User } from '../models/User';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Public: list doctors with basic info
router.get('/', async (_req, res) => {
  const doctors = await Doctor.find().populate('user', 'name email avatar role');
  const result = doctors.map((d) => ({
    id: d._id,
    name: (d as any).user?.name,
    email: (d as any).user?.email,
    avatar: (d as any).user?.avatar,
    specialization: d.specialization,
    experience: d.experience,
    fee: d.fee,
    rating: d.rating,
  }));
  res.json({ doctors: result });
});

// GET /api/doctors/profile - Get doctor's own profile
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.auth?.userId;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Try to find existing doctor profile
    let doctor = await Doctor.findOne({ user: userId });
    
    // If no doctor profile exists, return user data with defaults
    if (!doctor) {
      return res.json({
        doctor: {
          name: user.name,
          email: user.email,
          phone: '',
          address: '',
          specialization: user.specialization || '',
          experience: user.experience || 0,
          fee: user.fee || 0,
          rating: user.rating || 0,
          bio: '',
          languages: [],
          education: '',
          certifications: [],
          availability: [],
          isApproved: false
        }
      });
    }

    // Return existing doctor profile
    res.json({
      doctor: {
        name: user.name,
        email: user.email,
        phone: doctor.phone || '',
        address: doctor.address || '',
        specialization: doctor.specialization || user.specialization || '',
        experience: doctor.experience || user.experience || 0,
        fee: doctor.fee || user.fee || 0,
        rating: doctor.rating || user.rating || 0,
        bio: doctor.bio || '',
        languages: doctor.languages || [],
        education: doctor.education?.[0]?.degree || '',
        certifications: doctor.certifications?.map(c => c.name) || [],
        availability: doctor.availability || [],
        isApproved: doctor.isApproved || false
      }
    });
  } catch (error) {
    console.error('Error fetching doctor profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/doctors/profile - Update doctor profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.auth?.userId;
    const {
      name,
      phone,
      address,
      specialization,
      experience,
      fee,
      bio,
      languages,
      education,
      certifications,
      availability
    } = req.body;

    // Update user fields
    await User.findByIdAndUpdate(userId, {
      name,
      specialization,
      experience,
      fee
    });

    // Find or create doctor profile
    let doctor = await Doctor.findOne({ user: userId });
    
    if (!doctor) {
      // Create new doctor profile
      doctor = new Doctor({
        user: userId,
        specialization: specialization || '',
        experience: experience || 0,
        fee: fee || 0,
        phone: phone || '',
        address: address || '',
        bio: bio || '',
        languages: languages || [],
        education: education ? [{
          degree: education,
          institution: '',
          graduationYear: new Date().getFullYear(),
          isValidated: false
        }] : [],
        certifications: certifications?.map((cert: string) => ({
          name: cert,
          issuedBy: '',
          issuedDate: new Date(),
          isValidated: false
        })) || [],
        availability: availability || [],
        rating: 4.5,
        isApproved: false,
        canWork: false
      });
    } else {
      // Update existing doctor profile
      doctor.specialization = specialization || doctor.specialization;
      doctor.experience = experience ?? doctor.experience;
      doctor.fee = fee ?? doctor.fee;
      doctor.phone = phone || doctor.phone;
      doctor.address = address || doctor.address;
      doctor.bio = bio || doctor.bio;
      doctor.languages = languages || doctor.languages;
      
      if (education && (!doctor.education || doctor.education.length === 0)) {
        doctor.education = [{
          degree: education,
          institution: '',
          graduationYear: new Date().getFullYear(),
          isValidated: false
        }];
      }
      
      if (certifications && certifications.length > 0) {
        doctor.certifications = certifications.map((cert: string) => ({
          name: cert,
          issuedBy: '',
          issuedDate: new Date(),
          isValidated: false
        }));
      }
      
      if (availability) {
        doctor.availability = availability;
      }
    }

    await doctor.save();

    res.json({
      message: 'Profile updated successfully',
      doctor: {
        name,
        phone: doctor.phone,
        address: doctor.address,
        specialization: doctor.specialization,
        experience: doctor.experience,
        fee: doctor.fee,
        bio: doctor.bio,
        languages: doctor.languages,
        education: doctor.education?.[0]?.degree || '',
        certifications: doctor.certifications?.map(c => c.name) || [],
        availability: doctor.availability,
        isApproved: doctor.isApproved
      }
    });
  } catch (error) {
    console.error('Error updating doctor profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;


