import { Router, Request, Response } from 'express';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Get admin dashboard statistics
router.get('/stats', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    // Get counts
    const totalDoctors = await Doctor.countDocuments();
    const activeDoctors = await Doctor.countDocuments({ isApproved: true, isBlocked: false });
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalAppointments = await Appointment.countDocuments();
    
    // Get today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayAppointments = await Appointment.countDocuments({
      preferredDate: {
        $gte: today.toISOString().split('T')[0],
        $lt: tomorrow.toISOString().split('T')[0]
      }
    });

    // Get last month's data for comparison
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const lastMonthDoctors = await Doctor.countDocuments({
      createdAt: { $lt: lastMonth }
    });
    
    const lastMonthPatients = await User.countDocuments({
      role: 'patient',
      createdAt: { $lt: lastMonth }
    });

    // Calculate trends
    const doctorTrend = lastMonthDoctors > 0 
      ? Math.round(((totalDoctors - lastMonthDoctors) / lastMonthDoctors) * 100) 
      : 0;
    
    const patientTrend = lastMonthPatients > 0 
      ? Math.round(((totalPatients - lastMonthPatients) / lastMonthPatients) * 100) 
      : 0;

    // Get appointment stats
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ 
      $or: [{ status: 'cancelled' }, { status: 'declined' }] 
    });
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });

    // Get specialty distribution
    const specialtyDistribution = await Doctor.aggregate([
      {
        $group: {
          _id: '$specialization',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    const totalSpecialtyDoctors = specialtyDistribution.reduce((sum, item) => sum + item.count, 0);
    const specialties = specialtyDistribution.map(item => ({
      specialty: item._id || 'Not Specified',
      count: item.count,
      percentage: totalSpecialtyDoctors > 0 ? Math.round((item.count / totalSpecialtyDoctors) * 100) : 0
    }));

    res.json({
      overview: {
        totalDoctors,
        activeDoctors,
        totalPatients,
        todayAppointments,
        totalAppointments
      },
      trends: {
        doctorTrend,
        patientTrend,
        activeDoctorTrend: Math.round((activeDoctors / totalDoctors) * 100) || 0
      },
      appointments: {
        total: totalAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        pending: pendingAppointments
      },
      specialties
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;



