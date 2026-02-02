import { Router } from 'express';
import { VideoConsultation } from '../models/VideoConsultation.js';
import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import {
  generateJitsiRoomId,
  generateJitsiRoomName,
  JITSI_CONFIG,
  VIDEO_CONSULTATION_DURATION,
  VIDEO_TOTAL_BLOCK,
  calculateVideoSlots,
  calculateInPersonSlots,
  checkSlotConflict,
  isWithinConsultationWindow,
  calculateRemainingTime
} from '../services/jitsiService.js';
import { sendVideoConsultationReminder, sendVideoConsultationEnded } from '../services/videoEmailService.js';

const router = Router();

/**
 * Get available slots for video consultation
 * Implements 15-minute slots with 10-minute gaps
 */
router.get('/available-slots/:doctorId/:date', requireAuth, async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    const { consultationType = 'video' } = req.query;
    
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    // Get day of week
    const requestedDate = new Date(date);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[requestedDate.getDay()];
    
    // Check doctor availability for this day
    const dayAvailability = doctor.availability?.find(
      a => a.day.toLowerCase() === dayName && a.enabled
    );
    
    if (!dayAvailability) {
      return res.json({
        availableSlots: [],
        bookedSlots: [],
        isAvailable: false,
        message: `Doctor is not available on ${dayName}`
      });
    }
    
    // Get all existing bookings for this doctor on this date
    const existingAppointments = await Appointment.find({
      doctor: doctorId,
      preferredDate: date,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const existingBookings = existingAppointments.map(apt => ({
      time: apt.preferredTime,
      consultationType: apt.consultationType
    }));
    
    // Calculate available slots based on consultation type
    let availableSlots: string[];
    if (consultationType === 'video') {
      availableSlots = calculateVideoSlots(
        dayAvailability.start,
        dayAvailability.end,
        existingBookings
      );
    } else {
      availableSlots = calculateInPersonSlots(
        dayAvailability.start,
        dayAvailability.end,
        existingBookings
      );
    }
    
    // Get booked slots
    const bookedSlots = existingBookings.map(b => b.time);
    
    // Check if doctor has reached max patients
    const maxPatientsPerDay = doctor.maxPatientsPerDay || 8;
    const currentBookings = existingAppointments.length;
    const isFullyBooked = currentBookings >= maxPatientsPerDay;
    
    return res.json({
      availableSlots: isFullyBooked ? [] : availableSlots,
      allSlots: availableSlots,
      bookedSlots,
      isAvailable: availableSlots.length > 0 && !isFullyBooked,
      isFullyBooked,
      maxPatientsPerDay,
      currentBookingsCount: currentBookings,
      remainingSlots: maxPatientsPerDay - currentBookings,
      dayAvailability,
      consultationType
    });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ message: 'Failed to fetch available slots' });
  }
});

/**
 * Validate a slot before booking
 */
router.post('/validate-slot', requireAuth, async (req, res) => {
  try {
    const { doctorId, date, time, consultationType } = req.body;
    
    // Get existing bookings
    const existingAppointments = await Appointment.find({
      doctor: doctorId,
      preferredDate: date,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const existingBookings = existingAppointments.map(apt => ({
      time: apt.preferredTime,
      consultationType: apt.consultationType
    }));
    
    // Check for conflicts
    const conflict = checkSlotConflict(time, consultationType, existingBookings);
    
    if (conflict.hasConflict) {
      return res.status(400).json({
        isValid: false,
        message: conflict.reason
      });
    }
    
    return res.json({
      isValid: true,
      message: 'Slot is available'
    });
  } catch (error) {
    console.error('Error validating slot:', error);
    res.status(500).json({ message: 'Failed to validate slot' });
  }
});

/**
 * Create video consultation session for an appointment
 */
router.post('/create-session', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    // Find the appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate('patient');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    if (appointment.consultationType !== 'video') {
      return res.status(400).json({ message: 'This appointment is not a video consultation' });
    }
    
    if (appointment.status !== 'confirmed') {
      return res.status(400).json({ message: 'Appointment must be confirmed before creating video session' });
    }
    
    // Check if session already exists
    const existingSession = await VideoConsultation.findOne({ appointment: appointmentId });
    if (existingSession) {
      return res.json({
        session: existingSession,
        jitsiConfig: JITSI_CONFIG,
        message: 'Session already exists'
      });
    }
    
    // Get doctor and patient names
    const doctor = await Doctor.findById(appointment.doctor).populate('user');
    const patient = await User.findById(appointment.patient);
    
    const doctorName = (doctor as any)?.user?.name || 'Doctor';
    const patientName = patient?.name || appointment.patientName;
    
    // Generate Jitsi room details
    const jitsiRoomId = generateJitsiRoomId(appointmentId);
    const jitsiRoomName = generateJitsiRoomName(doctorName, patientName);
    
    // Calculate scheduled start time
    const [hours, minutes] = appointment.preferredTime.split(':').map(Number);
    const scheduledStartTime = new Date(appointment.preferredDate);
    scheduledStartTime.setHours(hours, minutes, 0, 0);
    
    // Create video consultation session
    const session = await VideoConsultation.create({
      appointment: appointmentId,
      doctor: appointment.doctor,
      patient: appointment.patient,
      jitsiRoomId,
      jitsiRoomName,
      scheduledStartTime,
      maxDuration: VIDEO_CONSULTATION_DURATION,
      status: 'scheduled',
      consultationType: 'video',
      chatMessages: [],
      remindersSent: {
        tenMinutes: false,
        fiveMinutes: false
      }
    });
    
    return res.json({
      session,
      jitsiConfig: JITSI_CONFIG,
      message: 'Video consultation session created'
    });
  } catch (error) {
    console.error('Error creating video session:', error);
    res.status(500).json({ message: 'Failed to create video session' });
  }
});

/**
 * Get video consultation session details
 */
router.get('/session/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.auth!.userId;
    
    let session = await VideoConsultation.findOne({ appointment: appointmentId })
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name email' } },
          { path: 'patient', select: 'name email' }
        ]
      });
    
    // If no session exists, try to create one for valid video appointments
    if (!session) {
      const appointment = await Appointment.findById(appointmentId)
        .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
        .populate('patient', 'name email');
      
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }
      
      if (appointment.consultationType !== 'video') {
        return res.status(400).json({ message: 'This appointment is not a video consultation' });
      }
      
      if (appointment.status !== 'confirmed') {
        return res.status(400).json({ message: 'Appointment must be confirmed to access video session' });
      }
      
      // Auto-create session for existing video appointments
      const doctorName = (appointment.doctor as any)?.user?.name || 'Doctor';
      const patientName = (appointment.patient as any)?.name || appointment.patientName;
      
      const jitsiRoomId = generateJitsiRoomId(appointmentId);
      const jitsiRoomName = generateJitsiRoomName(doctorName, patientName);
      
      // Calculate scheduled start time
      const [hours, minutes] = appointment.preferredTime.split(':').map(Number);
      const scheduledStartTime = new Date(appointment.preferredDate);
      scheduledStartTime.setHours(hours, minutes, 0, 0);
      
      const newSession = await VideoConsultation.create({
        appointment: appointmentId,
        doctor: appointment.doctor,
        patient: appointment.patient,
        jitsiRoomId,
        jitsiRoomName,
        scheduledStartTime,
        maxDuration: VIDEO_CONSULTATION_DURATION,
        status: 'scheduled',
        consultationType: 'video',
        chatMessages: [],
        remindersSent: {
          tenMinutes: false,
          fiveMinutes: false
        }
      });
      
      console.log('Auto-created video session for appointment:', appointmentId);
      
      // Reload with populated fields
      session = await VideoConsultation.findById(newSession._id)
        .populate({
          path: 'appointment',
          populate: [
            { path: 'doctor', populate: { path: 'user', select: 'name email' } },
            { path: 'patient', select: 'name email' }
          ]
        });
    }
    
    if (!session) {
      return res.status(404).json({ message: 'Video session not found' });
    }
    
    // Check if user is authorized (doctor or patient)
    const appointment = session.appointment as any;
    const doctorUserId = appointment?.doctor?.user?._id?.toString();
    const patientId = appointment?.patient?._id?.toString();
    
    const isDoctor = doctorUserId === userId;
    const isPatient = patientId === userId;
    
    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: 'You are not authorized to access this session' });
    }
    
    // Calculate time info
    const canJoin = isWithinConsultationWindow(session.scheduledStartTime, session.maxDuration);
    const remainingTime = session.status === 'in-progress' && session.actualStartTime
      ? calculateRemainingTime(session.actualStartTime, session.maxDuration)
      : null;
    
    return res.json({
      session,
      jitsiConfig: JITSI_CONFIG,
      canJoin,
      remainingTime,
      isDoctor,
      isPatient,
      userRole: isDoctor ? 'doctor' : 'patient'
    });
  } catch (error) {
    console.error('Error fetching video session:', error);
    res.status(500).json({ message: 'Failed to fetch video session' });
  }
});

/**
 * Join video consultation
 */
router.post('/join/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.auth!.userId;
    
    let session = await VideoConsultation.findOne({ appointment: appointmentId })
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name email' } },
          { path: 'patient', select: 'name email' }
        ]
      });
    
    // Auto-create session if it doesn't exist
    if (!session) {
      const appointment = await Appointment.findById(appointmentId)
        .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
        .populate('patient', 'name email');
      
      if (!appointment || appointment.consultationType !== 'video' || appointment.status !== 'confirmed') {
        return res.status(404).json({ message: 'Valid video appointment not found' });
      }
      
      const doctorName = (appointment.doctor as any)?.user?.name || 'Doctor';
      const patientName = (appointment.patient as any)?.name || appointment.patientName;
      
      const [hours, minutes] = appointment.preferredTime.split(':').map(Number);
      const scheduledStartTime = new Date(appointment.preferredDate);
      scheduledStartTime.setHours(hours, minutes, 0, 0);
      
      const newSession = await VideoConsultation.create({
        appointment: appointmentId,
        doctor: appointment.doctor,
        patient: appointment.patient,
        jitsiRoomId: generateJitsiRoomId(appointmentId),
        jitsiRoomName: generateJitsiRoomName(doctorName, patientName),
        scheduledStartTime,
        maxDuration: VIDEO_CONSULTATION_DURATION,
        status: 'scheduled',
        consultationType: 'video',
        chatMessages: [],
        remindersSent: { tenMinutes: false, fiveMinutes: false }
      });
      
      session = await VideoConsultation.findById(newSession._id)
        .populate({
          path: 'appointment',
          populate: [
            { path: 'doctor', populate: { path: 'user', select: 'name email' } },
            { path: 'patient', select: 'name email' }
          ]
        });
    }
    
    if (!session) {
      return res.status(404).json({ message: 'Video session not found' });
    }
    
    // Check authorization
    const appointment = session.appointment as any;
    const doctorUserId = appointment?.doctor?.user?._id?.toString();
    const patientId = appointment?.patient?._id?.toString();
    
    const isDoctor = doctorUserId === userId;
    const isPatient = patientId === userId;
    
    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: 'You are not authorized to join this session' });
    }
    
    // Check if within consultation window
    if (!isWithinConsultationWindow(session.scheduledStartTime, session.maxDuration)) {
      return res.status(400).json({ 
        message: 'Cannot join - consultation time window has not started or has ended' 
      });
    }
    
    // Update join status
    const now = new Date();
    if (isDoctor && !session.doctorJoined) {
      session.doctorJoined = true;
      session.doctorJoinedAt = now;
    } else if (isPatient && !session.patientJoined) {
      session.patientJoined = true;
      session.patientJoinedAt = now;
    }
    
    // If both have joined and session not started, start it
    if (session.doctorJoined && session.patientJoined && session.status === 'scheduled') {
      session.status = 'in-progress';
      session.actualStartTime = now;
    } else if (session.status === 'scheduled') {
      session.status = 'waiting';
    }
    
    await session.save();
    
    // Get user display name
    const displayName = isDoctor 
      ? `Dr. ${appointment?.doctor?.user?.name || 'Doctor'}`
      : appointment?.patient?.name || 'Patient';
    
    return res.json({
      session,
      jitsiConfig: {
        ...JITSI_CONFIG,
        userInfo: {
          displayName,
          email: isDoctor ? appointment?.doctor?.user?.email : appointment?.patient?.email
        }
      },
      roomId: session.jitsiRoomId,
      roomName: session.jitsiRoomName,
      isDoctor,
      displayName
    });
  } catch (error) {
    console.error('Error joining video session:', error);
    res.status(500).json({ message: 'Failed to join video session' });
  }
});

/**
 * Send chat message in video consultation
 */
router.post('/chat/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { message } = req.body;
    const userId = req.auth!.userId;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }
    
    const session = await VideoConsultation.findOne({ appointment: appointmentId })
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name email' } },
          { path: 'patient', select: 'name email' }
        ]
      });
    
    if (!session) {
      return res.status(404).json({ message: 'Video session not found' });
    }
    
    // Check authorization
    const appointment = session.appointment as any;
    const doctorUserId = appointment?.doctor?.user?._id?.toString();
    const patientId = appointment?.patient?._id?.toString();
    
    const isDoctor = doctorUserId === userId;
    const isPatient = patientId === userId;
    
    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const senderName = isDoctor 
      ? `Dr. ${appointment?.doctor?.user?.name || 'Doctor'}`
      : appointment?.patient?.name || 'Patient';
    
    // Add message
    session.chatMessages.push({
      sender: isDoctor ? 'doctor' : 'patient',
      senderName,
      message: message.trim(),
      timestamp: new Date()
    });
    
    await session.save();
    
    return res.json({
      message: 'Message sent',
      chatMessages: session.chatMessages
    });
  } catch (error) {
    console.error('Error sending chat message:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

/**
 * Get chat messages for video consultation
 */
router.get('/chat/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.auth!.userId;
    
    const session = await VideoConsultation.findOne({ appointment: appointmentId })
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name' } },
          { path: 'patient', select: 'name' }
        ]
      });
    
    if (!session) {
      return res.status(404).json({ message: 'Video session not found' });
    }
    
    // Check authorization
    const appointment = session.appointment as any;
    const doctorUserId = appointment?.doctor?.user?._id?.toString();
    const patientId = appointment?.patient?._id?.toString();
    
    if (doctorUserId !== userId && patientId !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    return res.json({
      chatMessages: session.chatMessages
    });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
});

/**
 * End video consultation
 */
router.post('/end/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { reason } = req.body;
    const userId = req.auth!.userId;
    
    const session = await VideoConsultation.findOne({ appointment: appointmentId })
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name email' } },
          { path: 'patient', select: 'name email' }
        ]
      });
    
    if (!session) {
      return res.status(404).json({ message: 'Video session not found' });
    }
    
    // Check authorization
    const appointment = session.appointment as any;
    const doctorUserId = appointment?.doctor?.user?._id?.toString();
    const patientId = appointment?.patient?._id?.toString();
    
    const isDoctor = doctorUserId === userId;
    const isPatient = patientId === userId;
    
    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    // Calculate duration
    const now = new Date();
    let duration = 0;
    if (session.actualStartTime) {
      duration = Math.round((now.getTime() - session.actualStartTime.getTime()) / 60000);
    }
    
    // Determine status
    let status: 'completed' | 'cancelled' = 'completed';
    let cancellationReason: string | undefined;
    
    // If ended within first 2 minutes or call never started properly, mark as cancelled
    if (duration < 2 && !session.doctorJoined && !session.patientJoined) {
      status = 'cancelled';
      cancellationReason = reason || 'Session ended without participants joining';
    } else if (reason) {
      // If a reason is provided (network issue, early leave), mark as cancelled
      status = 'cancelled';
      cancellationReason = reason;
    }
    
    // Update session
    session.status = status;
    session.actualEndTime = now;
    session.duration = duration;
    if (cancellationReason) {
      session.cancellationReason = cancellationReason;
    }
    
    await session.save();
    
    // Update appointment status
    await Appointment.findByIdAndUpdate(appointmentId, {
      status: status === 'completed' ? 'completed' : 'cancelled',
      ...(cancellationReason && { declineReason: cancellationReason })
    });
    
    // Send notifications
    try {
      const doctorName = appointment?.doctor?.user?.name || 'Doctor';
      const patientName = appointment?.patient?.name || 'Patient';
      const doctorEmail = appointment?.doctor?.user?.email;
      const patientEmail = appointment?.patient?.email;
      
      // Notify both parties
      if (doctorEmail) {
        await sendVideoConsultationEnded({
          to: doctorEmail,
          recipientName: doctorName,
          patientName,
          doctorName,
          date: appointment.preferredDate,
          time: appointment.preferredTime,
          duration,
          status
        });
      }
      
      if (patientEmail) {
        await sendVideoConsultationEnded({
          to: patientEmail,
          recipientName: patientName,
          patientName,
          doctorName,
          date: appointment.preferredDate,
          time: appointment.preferredTime,
          duration,
          status
        });
      }
    } catch (emailError) {
      console.error('Failed to send end call notifications:', emailError);
    }
    
    return res.json({
      message: `Consultation ${status}`,
      session,
      duration
    });
  } catch (error) {
    console.error('Error ending video session:', error);
    res.status(500).json({ message: 'Failed to end video session' });
  }
});

/**
 * Auto-end session (called by timer)
 */
router.post('/auto-end/:appointmentId', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    const session = await VideoConsultation.findOne({ 
      appointment: appointmentId,
      status: 'in-progress'
    });
    
    if (!session) {
      return res.status(404).json({ message: 'Active session not found' });
    }
    
    // Auto-end after max duration
    session.status = 'completed';
    session.actualEndTime = new Date();
    if (session.actualStartTime) {
      session.duration = Math.round(
        (session.actualEndTime.getTime() - session.actualStartTime.getTime()) / 60000
      );
    }
    
    await session.save();
    
    // Update appointment
    await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
    
    return res.json({
      message: 'Session auto-ended',
      session
    });
  } catch (error) {
    console.error('Error auto-ending session:', error);
    res.status(500).json({ message: 'Failed to auto-end session' });
  }
});

/**
 * Get video consultation logs for doctor
 */
router.get('/logs/doctor', requireAuth, async (req, res) => {
  try {
    const userId = req.auth!.userId;
    
    // Find doctor by user ID
    const doctor = await Doctor.findOne({ user: userId });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const sessions = await VideoConsultation.find({ doctor: doctor._id })
      .populate({
        path: 'appointment',
        populate: { path: 'patient', select: 'name email' }
      })
      .sort({ createdAt: -1 })
      .limit(50);
    
    return res.json({ sessions });
  } catch (error) {
    console.error('Error fetching doctor logs:', error);
    res.status(500).json({ message: 'Failed to fetch logs' });
  }
});

/**
 * Get video consultation logs for patient
 */
router.get('/logs/patient', requireAuth, async (req, res) => {
  try {
    const userId = req.auth!.userId;
    
    const sessions = await VideoConsultation.find({ patient: userId })
      .populate({
        path: 'appointment',
        populate: {
          path: 'doctor',
          populate: { path: 'user', select: 'name email' }
        }
      })
      .sort({ createdAt: -1 })
      .limit(50);
    
    return res.json({ sessions });
  } catch (error) {
    console.error('Error fetching patient logs:', error);
    res.status(500).json({ message: 'Failed to fetch logs' });
  }
});

/**
 * Get upcoming video consultations
 */
router.get('/upcoming', requireAuth, async (req, res) => {
  try {
    const userId = req.auth!.userId;
    
    // Check if user is a doctor
    const doctor = await Doctor.findOne({ user: userId });
    
    const now = new Date();
    const query = doctor 
      ? { doctor: doctor._id, scheduledStartTime: { $gte: now }, status: { $in: ['scheduled', 'waiting'] } }
      : { patient: userId, scheduledStartTime: { $gte: now }, status: { $in: ['scheduled', 'waiting'] } };
    
    const sessions = await VideoConsultation.find(query)
      .populate({
        path: 'appointment',
        populate: [
          { path: 'doctor', populate: { path: 'user', select: 'name' } },
          { path: 'patient', select: 'name' }
        ]
      })
      .sort({ scheduledStartTime: 1 });
    
    return res.json({ sessions });
  } catch (error) {
    console.error('Error fetching upcoming consultations:', error);
    res.status(500).json({ message: 'Failed to fetch upcoming consultations' });
  }
});

export default router;
