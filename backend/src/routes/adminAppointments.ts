import { Router } from 'express';
import { Appointment } from '../models/Appointment.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Admin: Get all appointments
router.get('/', requireAuth, async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'name email avatar')
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      })
      .sort({ createdAt: -1 });
    res.json({ appointments });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update appointment status
router.put('/:id/status', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('patient', 'name email')
     .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      });
    
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment, message: 'Appointment status updated' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete appointment
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ message: 'Appointment deleted successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Reassign appointment to different doctor
router.put('/:id/reassign', requireAuth, async (req, res) => {
  try {
    const { doctorId } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { doctor: doctorId },
      { new: true }
    ).populate('patient', 'name email')
     .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      });
    
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment, message: 'Appointment reassigned successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;


