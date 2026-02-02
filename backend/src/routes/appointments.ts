import { Router } from 'express';
import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';
import nodemailer from 'nodemailer';
import { notifyNewAppointment } from '../services/notificationService.js';

const router = Router();

// Helper function to check if appointment date/time is in the future
const isAppointmentFuture = (preferredDate: string, preferredTime: string): boolean => {
  const [hours, minutes] = preferredTime.split(':').map(Number);
  const appointmentDateTime = new Date(preferredDate);
  appointmentDateTime.setHours(hours, minutes, 0, 0);
  return appointmentDateTime > new Date();
};

// Helper function to auto-update expired appointments
// Only cancels appointments that are more than 24 hours past their scheduled time
const updateExpiredAppointments = async () => {
  try {
    const now = new Date();
    const expiredAppointments = await Appointment.find({
      status: { $in: ['pending', 'confirmed'] }
    });

    for (const appt of expiredAppointments) {
      const [hours, minutes] = appt.preferredTime.split(':').map(Number);
      const appointmentDateTime = new Date(appt.preferredDate);
      appointmentDateTime.setHours(hours, minutes, 0, 0);
      
      // Add 24 hour grace period before auto-cancelling
      const gracePeriod = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
      const expiryTime = new Date(appointmentDateTime.getTime() + gracePeriod);

      if (expiryTime < now) {
        appt.status = 'cancelled';
        await appt.save();
        console.log(`Auto-updated expired appointment ${appt._id} to cancelled status (24hr grace period)`);
      }
    }
  } catch (error) {
    console.error('Error updating expired appointments:', error);
  }
};

// Run expired appointment update every hour (but NOT on server start to avoid cancelling during testing)
setInterval(updateExpiredAppointments, 60 * 60 * 1000);
// Disabled immediate run on server start - appointments should remain until 24 hours after scheduled time
// updateExpiredAppointments();

// Initialize email transporter
let emailTransporter: any = null;

// Strict SMTP setup using environment variables only
const setupEmailTransporter = async () => {
  if (!env.emailHost || !env.emailPort || !env.emailUser || !env.emailPass) {
    console.error('Email service not configured. Please set EMAIL_HOST, EMAIL_PORT, EMAIL_SECURE, EMAIL_USER, EMAIL_PASS in .env');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.emailUser,
        pass: env.emailPass
      }
    });

    emailTransporter = transporter;
    try {
      await transporter.verify();
      console.log(`Email service initialized: ${env.emailHost}:${env.emailPort}`);
    } catch (verifyErr: any) {
      console.warn('Email service verify failed, proceeding anyway:', verifyErr?.message || verifyErr);
    }
  } catch (error) {
    console.error('Email service verification failed:', error);
  }
};

setupEmailTransporter();

router.post('/', requireAuth, async (req, res) => {
  try {
    const { doctorId, preferredDate, preferredTime, consultationType, symptoms, notes, patientName, patientEmail, patientPhone, patientAge } = req.body;
    if (!doctorId || !preferredDate || !preferredTime || !consultationType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Update any expired appointments first
    await updateExpiredAppointments();

    // Check if patient already has an active/future appointment with this doctor
    const existingAppointments = await Appointment.find({
      patient: req.auth!.userId,
      doctor: doctor._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    // Filter to only include future appointments
    const futureAppointments = existingAppointments.filter(apt => 
      isAppointmentFuture(apt.preferredDate, apt.preferredTime)
    );
    
    if (futureAppointments.length > 0) {
      return res.status(400).json({ 
        message: 'You already have an active appointment with this doctor. Please wait for it to be completed or cancelled before booking another one.' 
      });
    }

    // Check if the time slot is already booked by another patient
    const timeSlotTaken = await Appointment.findOne({
      doctor: doctor._id,
      preferredDate,
      preferredTime,
      status: { $in: ['pending', 'confirmed'] }
    });

    // Only reject if the time slot is booked for a future appointment
    if (timeSlotTaken && isAppointmentFuture(timeSlotTaken.preferredDate, timeSlotTaken.preferredTime)) {
      return res.status(400).json({ 
        message: 'This time slot is already booked. Please select a different time.' 
      });
    }

    // Check if patient has booked the same time slot with a different doctor on the same date
    const patientTimeConflict = await Appointment.findOne({
      patient: req.auth!.userId,
      preferredDate,
      preferredTime,
      status: { $in: ['pending', 'confirmed'] }
    }).populate({
      path: 'doctor',
      populate: {
        path: 'user',
        select: 'name'
      }
    });

    // Only reject if the conflicting appointment is in the future
    if (patientTimeConflict && isAppointmentFuture(patientTimeConflict.preferredDate, patientTimeConflict.preferredTime)) {
      const conflictDoctorName = (patientTimeConflict as any).doctor?.name || (patientTimeConflict as any).doctor?.user?.name || 'another doctor';
      return res.status(400).json({ 
        message: `You already have an appointment at ${preferredTime} on this date with ${conflictDoctorName}. Please select a different time slot.` 
      });
    }

    // Check if patient has already booked 3 different doctors on the same date (only future appointments)
    const appointmentsOnDate = await Appointment.find({
      patient: req.auth!.userId,
      preferredDate,
      status: { $in: ['pending', 'confirmed'] }
    }).distinct('doctor');

    // Filter to only future appointments
    const futureAppointmentsOnDate = await Appointment.find({
      patient: req.auth!.userId,
      preferredDate,
      status: { $in: ['pending', 'confirmed'] }
    });

    const futureDoctorsOnDate = futureAppointmentsOnDate
      .filter(apt => isAppointmentFuture(apt.preferredDate, apt.preferredTime))
      .map(apt => apt.doctor.toString());

    if (futureDoctorsOnDate.length >= 3) {
      return res.status(400).json({ 
        message: 'You have reached the maximum limit of 3 doctor appointments per day. Please choose a different date or cancel an existing appointment.' 
      });
    }

    // Check if doctor has reached maximum patients for this date
    const maxPatientsPerDay = doctor.maxPatientsPerDay || 8;
    const doctorAppointmentsOnDate = await Appointment.countDocuments({
      doctor: doctor._id,
      preferredDate,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (doctorAppointmentsOnDate >= maxPatientsPerDay) {
      return res.status(400).json({ 
        message: 'Doctor has reached the maximum patient capacity for this date. Please choose a different date.' 
      });
    }

    const appt = await Appointment.create({
      patient: req.auth!.userId,
      doctor: doctor._id,
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      preferredDate,
      preferredTime,
      consultationType,
      symptoms,
      notes,
      status: 'pending',
      chatMessages: []
    });

    // Create notifications for both doctor and patient
    try {
      const patient = await User.findById(req.auth!.userId).select('name');
      const doctorUserId = doctor.user;
      const doctorUserDoc = await User.findById(doctorUserId).select('_id name email');
      
      console.log('Patient:', patient?.name);
      console.log('Doctor user ID:', doctorUserId);
      console.log('Doctor user found:', doctorUserDoc?.name);
      
      if (doctorUserDoc && patient) {
        // Notification for Doctor
        console.log('Creating notification for doctor user:', doctorUserDoc._id.toString());
        const doctorNotification = await Notification.create({
          title: 'New Appointment Request',
          message: `${patient.name} has requested an appointment on ${preferredDate} at ${preferredTime} for ${consultationType} consultation.`,
          type: 'info',
          targetAudience: 'individual',
          specificUsers: [doctorUserDoc._id],
          recipients: 1,
          sentDate: new Date(),
          status: 'sent',
          readBy: [],
          createdBy: req.auth!.userId
        });
        console.log('Doctor notification created successfully:', doctorNotification._id.toString());

        // Notification for Patient
        console.log('Creating notification for patient user:', patient._id);
        const patientNotification = await Notification.create({
          title: 'Appointment Request Submitted',
          message: `Your appointment request with Dr. ${doctorUserDoc.name} for ${preferredDate} at ${preferredTime} has been submitted. Waiting for doctor's approval.`,
          type: 'success',
          targetAudience: 'individual',
          specificUsers: [req.auth!.userId],
          recipients: 1,
          sentDate: new Date(),
          status: 'sent',
          readBy: [],
          createdBy: req.auth!.userId
        });
        console.log('Patient notification created successfully:', patientNotification._id.toString());
        
        // Notify admins about new appointment
        notifyNewAppointment(
          patient.name,
          doctorUserDoc.name,
          appt._id.toString(),
          `${preferredDate} at ${preferredTime}`
        );
      } else {
        console.log('Failed to create notifications - doctorUser:', !!doctorUserDoc, 'patient:', !!patient);
      }
    } catch (notificationError) {
      console.error('Error creating notifications:', notificationError);
      // Don't fail the appointment creation if notification fails
    }

    res.status(201).json({ appointment: appt });
  } catch (e: any) {
    console.error('Error creating appointment:', e);
    res.status(500).json({ message: e.message || 'Server error' });
  }
});

// Get patient's booked time slots for a specific date (to prevent double booking)
router.get('/patient-slots/:date', requireAuth, async (req, res) => {
  try {
    const { date } = req.params;
    
    const patientAppointments = await Appointment.find({
      patient: req.auth!.userId,
      preferredDate: date,
      status: { $in: ['pending', 'confirmed'] }
    }).populate({
      path: 'doctor',
      populate: {
        path: 'user',
        select: 'name'
      }
    }).select('preferredTime doctor');

    const bookedSlots = patientAppointments.map(apt => ({
      time: apt.preferredTime,
      doctorName: (apt as any).doctor?.name || (apt as any).doctor?.user?.name || 'Doctor'
    }));

    const appointmentCount = patientAppointments.length;

    res.json({ bookedSlots, appointmentCount, maxReached: appointmentCount >= 3 });
  } catch (e) {
    console.error('Error fetching patient slots:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booked time slots for a specific doctor on a specific date
router.get('/booked-slots/:doctorId/:date', async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    
    const bookedAppointments = await Appointment.find({
      doctor: doctorId,
      preferredDate: date,
      status: { $in: ['pending', 'confirmed'] }
    }).select('preferredTime');

    const bookedSlots = bookedAppointments.map(apt => apt.preferredTime);
    res.json({ bookedSlots });
  } catch (e) {
    console.error('Error fetching booked slots:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available time slots for a specific doctor on a specific date based on their availability settings
router.get('/available-slots/:doctorId/:date', async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    
    // Get doctor's availability settings
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get day of week from date (0 = Sunday, 1 = Monday, etc.)
    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];

    // Find availability for this day
    const dayAvailability = doctor.availability?.find(a => a.day.toLowerCase() === dayName);

    // If doctor is not available on this day, return empty array
    if (!dayAvailability || !dayAvailability.enabled) {
      return res.json({ availableSlots: [], isAvailable: false, message: 'Doctor is not available on this day' });
    }

    // Generate time slots based on doctor's availability
    const startTime = dayAvailability.start; // e.g., "09:00"
    const endTime = dayAvailability.end;     // e.g., "17:00"
    
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const slots: string[] = [];
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    // Generate slots in 1-hour intervals
    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      const timeSlot = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
      slots.push(timeSlot);
      
      // Move to next hour
      currentHour += 1;
      
      // If we've passed the end time, break
      if (currentHour > endHour || (currentHour === endHour && currentMinute >= endMinute)) {
        break;
      }
    }

    // Get already booked slots
    const bookedAppointments = await Appointment.find({
      doctor: doctorId,
      preferredDate: date,
      status: { $in: ['pending', 'confirmed'] }
    }).select('preferredTime');

    const bookedSlots = bookedAppointments.map(apt => apt.preferredTime);
    
    // Check doctor's daily capacity
    const maxPatientsPerDay = doctor.maxPatientsPerDay || 8;
    const currentBookingsCount = bookedAppointments.length;
    const remainingSlots = maxPatientsPerDay - currentBookingsCount;
    const isFullyBooked = currentBookingsCount >= maxPatientsPerDay;
    
    // Filter out booked slots, but if fully booked, return empty array
    const availableSlots = isFullyBooked ? [] : slots.filter(slot => !bookedSlots.includes(slot));

    res.json({ 
      availableSlots, 
      allSlots: slots,
      bookedSlots,
      isAvailable: !isFullyBooked,
      isFullyBooked,
      maxPatientsPerDay,
      currentBookingsCount,
      remainingSlots,
      message: isFullyBooked ? 'Doctor has reached maximum patient capacity for this day' : undefined,
      dayAvailability: {
        start: startTime,
        end: endTime,
        day: dayName
      }
    });
  } catch (e) {
    console.error('Error fetching available slots:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check doctor availability for a specific month (for calendar display)
router.get('/doctor-availability/:doctorId/:year/:month', async (req, res) => {
  try {
    const { doctorId, year, month } = req.params;
    
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Create a map of available days
    const availableDays: { [key: string]: boolean } = {};
    
    if (doctor.availability) {
      doctor.availability.forEach(dayAvail => {
        availableDays[dayAvail.day.toLowerCase()] = dayAvail.enabled;
      });
    }

    res.json({ availableDays, availability: doctor.availability || [] });
  } catch (e) {
    console.error('Error fetching doctor availability:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get patient's appointments
router.get('/me', requireAuth, async (req, res) => {
  try {
    const { Rating } = await import('../models/Rating.js');
    const appts = await Appointment.find({ patient: req.auth!.userId })
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      })
      .sort({ createdAt: -1 });
    
    // Check which appointments have been rated
    const appointmentsWithRating = await Promise.all(
      appts.map(async (appt) => {
        const rating = await Rating.findOne({ appointment: appt._id });
        return {
          ...appt.toObject(),
          hasRating: !!rating,
          rating: rating || null
        };
      })
    );
    
    res.json({ appointments: appointmentsWithRating });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get doctor's patient requests
router.get('/doctor/requests', requireAuth, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.auth!.userId });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const requests = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept appointment request
router.put('/:id/accept', requireAuth, async (req, res) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'confirmed' },
      { new: true }
    ).populate('patient', 'name email').populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email' }
    });
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    
    // Create notification for patient
    try {
      const doctorName = (appt.doctor as any)?.user?.name || (appt.doctor as any)?.name || 'Doctor';
      await Notification.create({
        title: 'Appointment Confirmed! ✅',
        message: `Great news! Dr. ${doctorName} has confirmed your appointment on ${appt.preferredDate} at ${appt.preferredTime}. Please arrive on time for your ${appt.consultationType} consultation.`,
        type: 'success',
        targetAudience: 'individual',
        specificUsers: [appt.patient],
        recipients: 1,
        sentDate: new Date(),
        status: 'sent',
        readBy: [],
        createdBy: req.auth!.userId
      });
      console.log('Patient notification created for accepted appointment');
    } catch (notificationError) {
      console.error('Error creating patient notification:', notificationError);
      // Don't fail the appointment acceptance if notification fails
    }
    
    // Create video consultation session if it's a video appointment
    if (appt.consultationType === 'video') {
      try {
        const { VideoConsultation } = await import('../models/VideoConsultation.js');
        const { generateJitsiRoomId, generateJitsiRoomName, VIDEO_CONSULTATION_DURATION } = await import('../services/jitsiService.js');
        const { sendVideoBookingConfirmation } = await import('../services/videoEmailService.js');
        
        // Check if session already exists
        const existingSession = await VideoConsultation.findOne({ appointment: appt._id });
        if (!existingSession) {
          const doctorName = (appt.doctor as any)?.user?.name || 'Doctor';
          const patientName = (appt.patient as any)?.name || appt.patientName;
          
          const jitsiRoomId = generateJitsiRoomId(appt._id.toString());
          const jitsiRoomName = generateJitsiRoomName(doctorName, patientName);
          
          // Calculate scheduled start time
          const [hours, minutes] = appt.preferredTime.split(':').map(Number);
          const scheduledStartTime = new Date(appt.preferredDate);
          scheduledStartTime.setHours(hours, minutes, 0, 0);
          
          await VideoConsultation.create({
            appointment: appt._id,
            doctor: appt.doctor,
            patient: appt.patient,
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
          console.log('Video consultation session created for appointment:', appt._id);
          
          // Send booking confirmation emails
          const doctorEmail = (appt.doctor as any)?.user?.email;
          const patientEmail = (appt.patient as any)?.email || appt.patientEmail;
          
          if (patientEmail) {
            await sendVideoBookingConfirmation({
              to: patientEmail,
              recipientName: patientName,
              doctorName,
              date: appt.preferredDate,
              time: appt.preferredTime
            });
          }
          
          if (doctorEmail) {
            await sendVideoBookingConfirmation({
              to: doctorEmail,
              recipientName: `Dr. ${doctorName}`,
              doctorName,
              date: appt.preferredDate,
              time: appt.preferredTime
            });
          }
        }
      } catch (videoError) {
        console.error('Error creating video consultation session:', videoError);
        // Don't fail appointment acceptance if video session creation fails
      }
    }
    
    res.json({ appointment: appt, message: 'Appointment confirmed successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Decline appointment request
router.put('/:id/decline', requireAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'declined', declineReason: reason },
      { new: true }
    ).populate('patient', 'name email').populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name' }
    });
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    
    // Create notification for patient
    try {
      const doctorName = (appt.doctor as any)?.user?.name || (appt.doctor as any)?.name || 'Doctor';
      await Notification.create({
        title: 'Appointment Declined',
        message: `Unfortunately, Dr. ${doctorName} has declined your appointment request for ${appt.preferredDate} at ${appt.preferredTime}. Reason: ${reason || 'Not specified'}. Please consider booking with another available doctor.`,
        type: 'warning',
        targetAudience: 'individual',
        specificUsers: [appt.patient],
        recipients: 1,
        sentDate: new Date(),
        status: 'sent',
        readBy: [],
        createdBy: req.auth!.userId
      });
      console.log('Patient notification created for declined appointment');
    } catch (notificationError) {
      console.error('Error creating patient notification:', notificationError);
      // Don't fail the appointment decline if notification fails
    }
    
    res.json({ appointment: appt, message: 'Appointment declined' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Refer appointment
router.put('/:id/refer', requireAuth, async (req, res) => {
  try {
    const { referredTo } = req.body;
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { referredTo, status: 'declined', declineReason: `Referred to ${referredTo}` },
      { new: true }
    ).populate('patient', 'name email');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment: appt, message: 'Appointment referred successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Send chat message
router.post('/:id/chat', requireAuth, async (req, res) => {
  try {
    const { message, sender } = req.body;
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });

    if (!appt.chatMessages) appt.chatMessages = [];
    appt.chatMessages.push({
      sender,
      message,
      timestamp: new Date()
    });
    await appt.save();

    res.json({ appointment: appt, message: 'Message sent successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel appointment (patient)
router.put('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    ).populate({
      path: 'doctor',
      populate: {
        path: 'user',
        select: 'name email avatar'
      }
    });
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment: appt, message: 'Appointment cancelled successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete/Verify appointment (doctor)
router.put('/:id/complete', requireAuth, async (req, res) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'completed' },
      { new: true }
    ).populate('patient', 'name email')
     .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      });
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment: appt, message: 'Appointment verified and completed successfully' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate OTP for appointment verification
router.post('/:id/generate-otp', requireAuth, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id).populate('patient', 'name phone');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (appt.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed appointments can be verified' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    appt.verificationOTP = otp;
    appt.otpExpiresAt = otpExpiresAt;
    await appt.save();
    
    let emailSent = false;
    let emailError: string | null = null;

    // Send email if configured and email is available
    if (emailTransporter && appt.patientEmail) {
      try {
        const mailOptions = {
          from: `CareAI <${env.emailUser || 'noreply@careai.com'}>`,
          to: appt.patientEmail,
          subject: 'CareAI - Appointment Verification OTP',
          text: `Hello ${appt.patientName},\n\nYour CareAI appointment verification OTP is: ${otp}\nThis OTP is valid for 10 minutes. Please provide it to your doctor to complete verification.\n\nDo not share this code with anyone.`,
          html: `
            <div style="font-family: -apple-system, Segoe UI, Roboto, Arial; background:#ffffff; margin:0; padding:0;">
              <div style="display:none; max-height:0; overflow:hidden; opacity:0;">Your CareAI verification code: ${otp}</div>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc; padding:24px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="background:#ffffff; border:1px solid #e5e7eb; border-radius:12px; padding:0;">
                      <tr>
                        <td style="padding:20px 24px; border-bottom:1px solid #f1f5f9;">
                          <div style="font-weight:700; font-size:18px; color:#0ea5e9;">CareAI</div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:20px 24px;">
                          <h2 style="margin:0 0 8px; color:#0ea5e9; font-size:20px;">Appointment Verification</h2>
                          <p style="margin:8px 0; color:#0f172a;">Hello ${appt.patientName},</p>
                          <p style="margin:8px 0; color:#0f172a;">Your appointment verification OTP is:</p>
                          <div style="background-color:#f0f9ff; padding:20px; text-align:center; border-radius:8px; margin:16px 0; border:1px solid #e0f2fe;">
                            <div style="color:#0ea5e9; font-size:36px; font-weight:700; letter-spacing:6px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;">${otp}</div>
                          </div>
                          <p style="margin:8px 0; color:#0f172a;"><strong>This OTP is valid for 10 minutes.</strong></p>
                          <p style="margin:8px 0; color:#0f172a;">Please provide this OTP to your doctor to complete the appointment verification.</p>
                          <p style="margin:8px 0; color:#dc2626; font-size:12px;">⚠️ Do not share this OTP with anyone except your doctor.</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:16px 24px; border-top:1px solid #f1f5f9;">
                          <p style="margin:0; color:#64748b; font-size:12px;">This is an automated message from CareAI. Please do not reply to this email.</p>
                        </td>
                      </tr>
                    </table>
                    <div style="color:#94a3b8; font-size:12px; margin-top:12px;">© ${new Date().getFullYear()} CareAI</div>
                  </td>
                </tr>
              </table>
            </div>
          `
        };

        await emailTransporter.sendMail(mailOptions);
        emailSent = true;
      } catch (emailErr: any) {
        console.error('Failed to send email:', emailErr.message);
        emailError = emailErr.message;
      }
    }
    
    res.json({ 
      message: emailSent ? 'OTP sent to patient email address' : (env.nodeEnv === 'production' ? 'Email send failed. Please check email configuration.' : 'OTP generated (Email not configured)'),
      email: appt.patientEmail ? appt.patientEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3') : 'Not available',
      emailSent,
      emailError,
      // Return OTP for testing when email is not sent and not in production
      otp: !emailSent && env.nodeEnv !== 'production' ? otp : undefined
    });
  } catch (e: any) {
    console.error('Error generating OTP:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify OTP and complete appointment
router.post('/:id/verify-otp', requireAuth, async (req, res) => {
  try {
    const { otp } = req.body;
    const appt = await Appointment.findById(req.params.id)
      .populate('patient', 'name email')
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email avatar'
        }
      });
    
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (!appt.verificationOTP) {
      return res.status(400).json({ message: 'No OTP generated for this appointment' });
    }
    if (!appt.otpExpiresAt || appt.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please generate a new one.' });
    }
    if (appt.verificationOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // OTP verified, complete the appointment
    appt.status = 'completed';
    appt.verificationOTP = undefined;
    appt.otpExpiresAt = undefined;
    await appt.save();

    res.json({ 
      appointment: appt, 
      message: 'Appointment verified and completed successfully' 
    });
  } catch (e: any) {
    console.error('Error verifying OTP:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;




