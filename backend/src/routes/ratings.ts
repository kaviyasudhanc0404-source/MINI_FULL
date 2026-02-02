import { Router } from 'express';
import { Rating } from '../models/Rating.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { notifyNewRating } from '../services/notificationService.js';

const router = Router();

// Submit a rating (patient only)
router.post('/', requireAuth, async (req, res) => {
  try {
    const { appointmentId, doctorId, rating, review } = req.body;
    
    if (!appointmentId || !doctorId || !rating) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    
    // Verify appointment exists and belongs to user
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    if (appointment.patient.toString() !== req.auth!.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    if (appointment.status !== 'completed') {
      return res.status(400).json({ message: 'Can only rate completed appointments' });
    }
    
    // Check if rating already exists
    const existingRating = await Rating.findOne({ appointment: appointmentId });
    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this appointment' });
    }
    
    // Create rating
    const newRating = new Rating({
      patient: req.auth!.userId,
      doctor: doctorId,
      appointment: appointmentId,
      rating,
      review: review || ''
    });
    
    await newRating.save();
    
    // Update doctor's average rating
    await updateDoctorRating(doctorId);
    
    // Notify admins about new rating
    try {
      const patient = await User.findById(req.auth!.userId).select('name');
      const doctor = await Doctor.findById(doctorId).populate('user', 'name');
      
      if (patient && doctor) {
        const doctorName = (doctor.user as any)?.name || 'Unknown Doctor';
        notifyNewRating(patient.name, doctorName, rating, newRating._id.toString());
      }
    } catch (notifError) {
      console.error('Failed to notify admins about new rating:', notifError);
    }
    
    res.json({ 
      message: 'Rating submitted successfully',
      rating: newRating 
    });
  } catch (error: any) {
    console.error('Error submitting rating:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get ratings for a doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const ratings = await Rating.find({ doctor: req.params.doctorId })
      .populate('patient', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    
    const totalRatings = await Rating.countDocuments({ doctor: req.params.doctorId });
    const avgRatingData = await Rating.aggregate([
      { $match: { doctor: new (require('mongoose').Types.ObjectId)(req.params.doctorId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    
    res.json({
      ratings,
      totalRatings,
      averageRating: avgRatingData[0]?.avgRating || 0
    });
  } catch (error: any) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all ratings (admin only)
router.get('/admin/all', requireAuth, async (req, res) => {
  try {
    if (req.auth!.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    
    const ratings = await Rating.find()
      .populate('patient', 'name email avatar')
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      })
      .populate('appointment', 'preferredDate preferredTime status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Rating.countDocuments();
    
    res.json({
      ratings,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error: any) {
    console.error('Error fetching all ratings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a rating (admin only)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (req.auth!.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const rating = await Rating.findById(req.params.id);
    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }
    
    const doctorId = rating.doctor;
    await rating.deleteOne();
    
    // Update doctor's average rating
    await updateDoctorRating(doctorId.toString());
    
    res.json({ message: 'Rating deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if user can rate an appointment
router.get('/can-rate/:appointmentId', requireAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId);
    
    if (!appointment) {
      return res.json({ canRate: false, reason: 'Appointment not found' });
    }
    
    if (appointment.patient.toString() !== req.auth!.userId) {
      return res.json({ canRate: false, reason: 'Not your appointment' });
    }
    
    if (appointment.status !== 'completed') {
      return res.json({ canRate: false, reason: 'Appointment not completed' });
    }
    
    const existingRating = await Rating.findOne({ appointment: req.params.appointmentId });
    if (existingRating) {
      return res.json({ canRate: false, reason: 'Already rated', rating: existingRating });
    }
    
    res.json({ canRate: true, appointment });
  } catch (error: any) {
    console.error('Error checking rating eligibility:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update doctor's average rating
async function updateDoctorRating(doctorId: string) {
  try {
    const avgRatingData = await Rating.aggregate([
      { $match: { doctor: new (require('mongoose').Types.ObjectId)(doctorId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    
    const avgRating = avgRatingData[0]?.avgRating || 0;
    
    await Doctor.findByIdAndUpdate(doctorId, {
      rating: Math.round(avgRating * 10) / 10 // Round to 1 decimal
    });
  } catch (error) {
    console.error('Error updating doctor rating:', error);
  }
}

export default router;
