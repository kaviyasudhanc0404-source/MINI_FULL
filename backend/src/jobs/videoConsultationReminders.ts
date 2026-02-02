import { VideoConsultation } from '../models/VideoConsultation.js';
import { Notification } from '../models/Notification.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { sendVideoConsultationReminder } from '../services/videoEmailService.js';
import { env } from '../config/env.js';

const FRONTEND_URL = env.corsOrigins[0] || 'http://localhost:5173';

/**
 * Check for upcoming video consultations and send reminders
 * Should be run every minute
 */
export async function checkVideoConsultationReminders() {
  try {
    const now = new Date();
    
    // Find sessions that need reminders
    const sessions = await VideoConsultation.find({
      status: { $in: ['scheduled', 'waiting'] },
      scheduledStartTime: { $gte: now }
    }).populate({
      path: 'appointment',
      populate: [
        { path: 'doctor', populate: { path: 'user', select: 'name email' } },
        { path: 'patient', select: 'name email' }
      ]
    });
    
    for (const session of sessions) {
      const appointment = session.appointment as any;
      if (!appointment) continue;
      
      const scheduledTime = new Date(session.scheduledStartTime);
      const timeDiff = scheduledTime.getTime() - now.getTime();
      const minutesUntil = Math.floor(timeDiff / 60000);
      
      const doctorName = appointment?.doctor?.user?.name || 'Doctor';
      const patientName = appointment?.patient?.name || 'Patient';
      const doctorEmail = appointment?.doctor?.user?.email;
      const patientEmail = appointment?.patient?.email;
      const doctorUserId = appointment?.doctor?.user?._id;
      const patientUserId = appointment?.patient?._id;
      
      const joinLink = `${FRONTEND_URL}/video-consultation/${appointment._id}`;
      
      // 10-minute reminder (between 9-11 minutes)
      if (minutesUntil >= 9 && minutesUntil <= 11 && !session.remindersSent.tenMinutes) {
        console.log(`Sending 10-minute reminder for session ${session._id}`);
        
        // Send emails
        if (doctorEmail) {
          await sendVideoConsultationReminder({
            to: doctorEmail,
            recipientName: `Dr. ${doctorName}`,
            doctorName,
            patientName,
            date: appointment.preferredDate,
            time: appointment.preferredTime,
            minutesBefore: 10,
            joinLink
          });
        }
        
        if (patientEmail) {
          await sendVideoConsultationReminder({
            to: patientEmail,
            recipientName: patientName,
            doctorName,
            patientName,
            date: appointment.preferredDate,
            time: appointment.preferredTime,
            minutesBefore: 10,
            joinLink
          });
        }
        
        // Create in-app notifications
        if (doctorUserId) {
          await Notification.create({
            title: '🎥 Video Consultation in 10 minutes',
            message: `Your video consultation with ${patientName} starts in 10 minutes. Please be ready to join.`,
            type: 'warning',
            targetAudience: 'individual',
            specificUsers: [doctorUserId],
            recipients: 1,
            sentDate: new Date(),
            status: 'sent',
            readBy: [],
            createdBy: doctorUserId,
            metadata: {
              type: 'appointment',
              appointmentId: appointment._id.toString()
            }
          });
        }
        
        if (patientUserId) {
          await Notification.create({
            title: '🎥 Video Consultation in 10 minutes',
            message: `Your video consultation with Dr. ${doctorName} starts in 10 minutes. Please be ready to join.`,
            type: 'warning',
            targetAudience: 'individual',
            specificUsers: [patientUserId],
            recipients: 1,
            sentDate: new Date(),
            status: 'sent',
            readBy: [],
            createdBy: patientUserId,
            metadata: {
              type: 'appointment',
              appointmentId: appointment._id.toString()
            }
          });
        }
        
        // Mark reminder as sent
        session.remindersSent.tenMinutes = true;
        await session.save();
      }
      
      // 5-minute reminder (between 4-6 minutes)
      if (minutesUntil >= 4 && minutesUntil <= 6 && !session.remindersSent.fiveMinutes) {
        console.log(`Sending 5-minute reminder for session ${session._id}`);
        
        // Send emails
        if (doctorEmail) {
          await sendVideoConsultationReminder({
            to: doctorEmail,
            recipientName: `Dr. ${doctorName}`,
            doctorName,
            patientName,
            date: appointment.preferredDate,
            time: appointment.preferredTime,
            minutesBefore: 5,
            joinLink
          });
        }
        
        if (patientEmail) {
          await sendVideoConsultationReminder({
            to: patientEmail,
            recipientName: patientName,
            doctorName,
            patientName,
            date: appointment.preferredDate,
            time: appointment.preferredTime,
            minutesBefore: 5,
            joinLink
          });
        }
        
        // Create in-app notifications
        if (doctorUserId) {
          await Notification.create({
            title: '⏰ Video Consultation in 5 minutes!',
            message: `Your video consultation with ${patientName} is about to start! Click to join now.`,
            type: 'alert',
            targetAudience: 'individual',
            specificUsers: [doctorUserId],
            recipients: 1,
            sentDate: new Date(),
            status: 'sent',
            readBy: [],
            createdBy: doctorUserId,
            metadata: {
              type: 'appointment',
              appointmentId: appointment._id.toString()
            }
          });
        }
        
        if (patientUserId) {
          await Notification.create({
            title: '⏰ Video Consultation in 5 minutes!',
            message: `Your video consultation with Dr. ${doctorName} is about to start! Click to join now.`,
            type: 'alert',
            targetAudience: 'individual',
            specificUsers: [patientUserId],
            recipients: 1,
            sentDate: new Date(),
            status: 'sent',
            readBy: [],
            createdBy: patientUserId,
            metadata: {
              type: 'appointment',
              appointmentId: appointment._id.toString()
            }
          });
        }
        
        // Mark reminder as sent
        session.remindersSent.fiveMinutes = true;
        await session.save();
      }
    }
    
    // Also check for no-shows (sessions that should have started but no one joined)
    const overdueSessionsCheck = await VideoConsultation.find({
      status: 'scheduled',
      scheduledStartTime: { $lt: new Date(now.getTime() - 10 * 60 * 1000) } // 10 minutes past start time
    });
    
    for (const session of overdueSessionsCheck) {
      if (!session.doctorJoined && !session.patientJoined) {
        session.status = 'no-show';
        await session.save();
        console.log(`Marked session ${session._id} as no-show`);
      }
    }
    
  } catch (error) {
    console.error('Error in video consultation reminder job:', error);
  }
}

/**
 * Start the reminder check interval
 */
export function startVideoConsultationReminderJob() {
  console.log('🎥 Starting video consultation reminder job...');
  
  // Run immediately on start
  checkVideoConsultationReminders();
  
  // Then run every minute
  setInterval(checkVideoConsultationReminders, 60 * 1000);
}
