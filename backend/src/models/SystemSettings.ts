import mongoose, { Document, Schema } from 'mongoose';

export interface ISystemSettings extends Document {
  // General Settings
  siteName: string;
  siteUrl: string;
  supportEmail: string;
  supportPhone: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  
  // User & Registration Settings
  allowUserRegistration: boolean;
  allowDoctorRegistration: boolean;
  requireEmailVerification: boolean;
  autoApproveDoctors: boolean;
  doctorVerificationDays: number; // Days before auto-deletion if not verified
  
  // Appointment Settings
  maxAppointmentsPerPatientPerDay: number;
  maxDoctorsPerPatient: number;
  appointmentCancellationHours: number; // Hours before appointment can't be cancelled
  enableAppointmentRating: boolean;
  
  // Notification Settings
  emailNotifications: boolean;
  appointmentReminderEnabled: boolean;
  appointmentReminderHours: number; // Hours before appointment
  doctorApprovalNotifications: boolean;
  patientNotifications: boolean;
  
  // Email Configuration
  emailHost: string;
  emailPort: number;
  emailSecure: boolean;
  emailUser: string;
  emailPassword: string;
  emailFrom: string;
  
  // Security Settings
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  twoFactorAuthEnabled: boolean;
  
  // AI/Chatbot Settings
  geminiApiKey: string;
  groqApiKey: string;
  aiChatbotEnabled: boolean;
  skinPredictionEnabled: boolean;
  maxChatHistoryMessages: number;
  
  // Payment Settings
  paymentGatewayEnabled: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  platformFeePercentage: number;
  currencyCode: string;
  
  // File Upload Settings
  maxFileUploadSizeMB: number;
  allowedFileTypes: string[];
  maxImagesPerUpload: number;
  
  // Platform Settings
  termsAndConditionsUrl: string;
  privacyPolicyUrl: string;
  auditLogRetentionDays: number;
  enablePlatformReviews: boolean;
  
  // System Info
  lastUpdatedBy: mongoose.Types.ObjectId;
  version: string;
}

const SystemSettingsSchema = new Schema<ISystemSettings>(
  {
    // General Settings
    siteName: { type: String, default: 'CareAI Healthcare' },
    siteUrl: { type: String, default: 'https://careai-health.com' },
    supportEmail: { type: String, default: 'support@careai-health.com' },
    supportPhone: { type: String, default: '+1-234-567-8900' },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: 'We are currently performing maintenance. Please check back soon.' },
    
    // User & Registration Settings
    allowUserRegistration: { type: Boolean, default: true },
    allowDoctorRegistration: { type: Boolean, default: true },
    requireEmailVerification: { type: Boolean, default: false },
    autoApproveDoctors: { type: Boolean, default: false },
    doctorVerificationDays: { type: Number, default: 7 },
    
    // Appointment Settings
    maxAppointmentsPerPatientPerDay: { type: Number, default: 3 },
    maxDoctorsPerPatient: { type: Number, default: 5 },
    appointmentCancellationHours: { type: Number, default: 24 },
    enableAppointmentRating: { type: Boolean, default: true },
    
    // Notification Settings
    emailNotifications: { type: Boolean, default: true },
    appointmentReminderEnabled: { type: Boolean, default: true },
    appointmentReminderHours: { type: Number, default: 24 },
    doctorApprovalNotifications: { type: Boolean, default: true },
    patientNotifications: { type: Boolean, default: true },
    
    // Email Configuration
    emailHost: { type: String, default: '' },
    emailPort: { type: Number, default: 587 },
    emailSecure: { type: Boolean, default: false },
    emailUser: { type: String, default: '' },
    emailPassword: { type: String, default: '' },
    emailFrom: { type: String, default: '' },
    
    // Security Settings
    sessionTimeoutMinutes: { type: Number, default: 60 },
    maxLoginAttempts: { type: Number, default: 5 },
    passwordMinLength: { type: Number, default: 8 },
    passwordRequireUppercase: { type: Boolean, default: true },
    passwordRequireNumbers: { type: Boolean, default: true },
    passwordRequireSymbols: { type: Boolean, default: false },
    twoFactorAuthEnabled: { type: Boolean, default: false },
    
    // AI/Chatbot Settings
    geminiApiKey: { type: String, default: '' },
    groqApiKey: { type: String, default: '' },
    aiChatbotEnabled: { type: Boolean, default: true },
    skinPredictionEnabled: { type: Boolean, default: true },
    maxChatHistoryMessages: { type: Number, default: 50 },
    
    // Payment Settings
    paymentGatewayEnabled: { type: Boolean, default: false },
    razorpayKeyId: { type: String, default: '' },
    razorpayKeySecret: { type: String, default: '' },
    platformFeePercentage: { type: Number, default: 0 },
    currencyCode: { type: String, default: 'INR' },
    
    // File Upload Settings
    maxFileUploadSizeMB: { type: Number, default: 10 },
    allowedFileTypes: { 
      type: [String], 
      default: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'] 
    },
    maxImagesPerUpload: { type: Number, default: 5 },
    
    // Platform Settings
    termsAndConditionsUrl: { type: String, default: '' },
    privacyPolicyUrl: { type: String, default: '' },
    auditLogRetentionDays: { type: Number, default: 90 },
    enablePlatformReviews: { type: Boolean, default: true },
    
    // System Info
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    version: { type: String, default: '1.0.0' }
  },
  { timestamps: true }
);

export const SystemSettings = mongoose.model<ISystemSettings>('SystemSettings', SystemSettingsSchema);
