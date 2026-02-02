import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

interface NotificationData {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  metadata?: {
    type?: 'doctor_registration' | 'patient_registration' | 'appointment' | 'rating';
    doctorId?: string;
    patientId?: string;
    appointmentId?: string;
    ratingId?: string;
  };
}

/**
 * Create a notification for all admin users
 */
export async function notifyAdmins(data: NotificationData): Promise<void> {
  try {
    // Get all admin users
    const admins = await User.find({ role: 'admin' });
    
    if (admins.length === 0) {
      console.log('No admin users found to notify');
      return;
    }

    // Create notification
    const notification = await Notification.create({
      title: data.title,
      message: data.message,
      type: data.type,
      targetAudience: 'individual',
      specificUsers: admins.map(admin => admin._id),
      recipients: admins.length,
      createdBy: admins[0]._id, // Use first admin as creator (system notification)
      status: 'sent',
      sentDate: new Date(),
      metadata: data.metadata
    });

    console.log(`✅ Admin notification created: ${data.title} (${admins.length} admins)`);
    return;
  } catch (error) {
    console.error('Failed to create admin notification:', error);
    // Don't throw - we don't want to break the main flow if notification fails
  }
}

/**
 * Create notification for new doctor registration
 */
export async function notifyNewDoctorRegistration(doctorName: string, doctorId: string, email: string): Promise<void> {
  await notifyAdmins({
    title: '👨‍⚕️ New Doctor Registration',
    message: `${doctorName} (${email}) has registered as a doctor and is pending approval.`,
    type: 'info',
    metadata: {
      type: 'doctor_registration',
      doctorId
    }
  });
}

/**
 * Create notification for new patient registration
 */
export async function notifyNewPatientRegistration(patientName: string, patientId: string, email: string): Promise<void> {
  await notifyAdmins({
    title: '👤 New Patient Registration',
    message: `${patientName} (${email}) has registered as a patient.`,
    type: 'success',
    metadata: {
      type: 'patient_registration',
      patientId
    }
  });
}

/**
 * Create notification for new appointment
 */
export async function notifyNewAppointment(patientName: string, doctorName: string, appointmentId: string, date: string): Promise<void> {
  await notifyAdmins({
    title: '📅 New Appointment Booked',
    message: `${patientName} booked an appointment with Dr. ${doctorName} on ${date}.`,
    type: 'info',
    metadata: {
      type: 'appointment',
      appointmentId
    }
  });
}

/**
 * Create notification for new rating
 */
export async function notifyNewRating(patientName: string, doctorName: string, rating: number, ratingId: string): Promise<void> {
  await notifyAdmins({
    title: '⭐ New Rating Submitted',
    message: `${patientName} gave Dr. ${doctorName} a ${rating}-star rating.`,
    type: 'success',
    metadata: {
      type: 'rating',
      ratingId
    }
  });
}

/**
 * Create notification for a specific patient about profile completion
 */
export async function notifyPatientProfileCompletion(patientId: string, patientName: string): Promise<void> {
  try {
    // Get the patient user
    const patient = await User.findById(patientId);
    
    if (!patient) {
      console.log('Patient not found for profile completion notification');
      return;
    }

    // Create notification for the patient
    const notification = await Notification.create({
      title: '👤 Complete Your Profile',
      message: `Welcome ${patientName}! Please complete your profile by adding your phone number, date of birth, gender, and address to get the best healthcare experience.`,
      type: 'info',
      targetAudience: 'individual',
      specificUsers: [patient._id],
      recipients: 1,
      createdBy: patient._id, // System notification
      status: 'sent',
      sentDate: new Date(),
      metadata: {
        type: 'patient_registration',
        patientId
      }
    });

    console.log(`✅ Patient profile completion notification created for: ${patientName}`);
    return;
  } catch (error) {
    console.error('Failed to create patient profile completion notification:', error);
    // Don't throw - we don't want to break the main flow if notification fails
  }
}
