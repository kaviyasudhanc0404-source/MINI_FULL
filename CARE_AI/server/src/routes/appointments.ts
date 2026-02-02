import { Router } from 'express';
import { Appointment } from '../models/Appointment';
import { Doctor } from '../models/Doctor';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Create appointment (patient)
router.post('/', requireAuth, async (req, res) => {
  try {
    const { doctorId, preferredDate, preferredTime, consultationType, symptoms, notes } = req.body;
    if (!doctorId || !preferredDate || !preferredTime || !consultationType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const appt = await Appointment.create({
      patient: req.auth!.userId,
      doctor: doctor._id,
      preferredDate,
      preferredTime,
      consultationType,
      symptoms,
      notes,
    });
    res.status(201).json({ appointment: appt });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my appointments (patient)
router.get('/me', requireAuth, async (req, res) => {
  try {
    console.log('Fetching appointments for patient:', req.auth!.userId);
    const appts = await Appointment.find({ patient: req.auth!.userId })
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      })
      .sort({ createdAt: -1 });
    
    console.log('Found appointments:', appts.length);
    res.json({ appointments: appts });
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

// Get doctor's appointment requests
router.get('/doctor/requests', requireAuth, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.auth!.userId });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    
    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email phone avatar')
      .sort({ createdAt: -1 });
    
    res.json({ appointments });
  } catch (error) {
    console.error('Error fetching doctor appointments:', error);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

// Accept appointment (doctor)
router.put('/:id/accept', requireAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    
    appointment.status = 'confirmed';
    await appointment.save();
    
    res.json({ message: 'Appointment confirmed', appointment });
  } catch (error) {
    console.error('Error accepting appointment:', error);
    res.status(500).json({ message: 'Failed to confirm appointment' });
  }
});

// Complete appointment (doctor)
router.put('/:id/complete', requireAuth, async (req, res) => {
  try {
    console.log('Complete appointment request for ID:', req.params.id);
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      console.log('Appointment not found:', req.params.id);
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    console.log('Current status:', appointment.status);
    appointment.status = 'completed';
    await appointment.save();
    console.log('Appointment completed successfully');
    
    res.json({ message: 'Appointment marked as completed', appointment });
  } catch (error) {
    console.error('Error completing appointment:', error);
    res.status(500).json({ message: 'Failed to complete appointment' });
  }
});

// Cancel appointment
router.put('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    
    appointment.status = 'cancelled';
    await appointment.save();
    
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ message: 'Failed to cancel appointment' });
  }
});

export default router;


