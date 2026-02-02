import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

// Video consultation constants
export const VIDEO_CONSULTATION_DURATION = 15; // 15 minutes
export const VIDEO_SLOT_GAP = 10; // 10 minutes gap after each video slot
export const VIDEO_TOTAL_BLOCK = VIDEO_CONSULTATION_DURATION + VIDEO_SLOT_GAP; // 25 minutes total block

// Jitsi Meet configuration
export const JITSI_CONFIG = {
  domain: 'meet.jit.si', // Public Jitsi server (can be replaced with self-hosted)
  configOverwrite: {
    startWithAudioMuted: false,
    startWithVideoMuted: false,
    disableDeepLinking: true,
    prejoinPageEnabled: false,
    enableClosePage: true,
    disableInviteFunctions: true,
    enableWelcomePage: false,
    enableLobby: false,
    requireDisplayName: true,
    defaultLanguage: 'en',
    resolution: 720,
    constraints: {
      video: {
        height: {
          ideal: 720,
          max: 720,
          min: 180
        }
      }
    },
    enableNoisyMicDetection: true,
    enableNoAudioDetection: true,
    notifications: ['lobby.knockingParticipant', 'notify.disconnected'],
    disableRemoteMute: true,
    remoteVideoMenu: {
      disableKick: true,
      disableGrantModerator: true
    },
    p2p: {
      enabled: true,
      stunServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    },
    analytics: {
      disabled: true
    },
    hideConferenceSubject: true,
    hideConferenceTimer: false,
    enableCalendarIntegration: false,
    toolbarButtons: [
      'microphone',
      'camera',
      'desktop',
      'fullscreen',
      'hangup',
      'chat',
      'settings',
      'tileview'
    ]
  },
  interfaceConfigOverwrite: {
    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
    SHOW_JITSI_WATERMARK: false,
    SHOW_WATERMARK_FOR_GUESTS: false,
    SHOW_BRAND_WATERMARK: false,
    BRAND_WATERMARK_LINK: '',
    SHOW_POWERED_BY: false,
    SHOW_PROMOTIONAL_CLOSE_PAGE: false,
    MOBILE_APP_PROMO: false,
    TOOLBAR_ALWAYS_VISIBLE: true,
    INITIAL_TOOLBAR_TIMEOUT: 20000,
    TOOLBAR_TIMEOUT: 4000,
    filmStripOnly: false,
    VERTICAL_FILMSTRIP: true,
    CLOSE_PAGE_GUEST_HINT: false,
    DISABLE_TRANSCRIPTION_SUBTITLES: true,
    DISABLE_RINGING: false,
    AUDIO_LEVEL_PRIMARY_COLOR: 'rgba(255,255,255,0.4)',
    AUDIO_LEVEL_SECONDARY_COLOR: 'rgba(255,255,255,0.2)'
  }
};

/**
 * Generate a unique Jitsi room ID for an appointment
 */
export function generateJitsiRoomId(appointmentId: string): string {
  const uniqueId = uuidv4().replace(/-/g, '').substring(0, 8);
  const timestamp = Date.now().toString(36);
  return `careai-${appointmentId}-${uniqueId}-${timestamp}`;
}

/**
 * Generate a secure room name for Jitsi
 */
export function generateJitsiRoomName(doctorName: string, patientName: string): string {
  const sanitize = (name: string) => name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);
  const randomSuffix = crypto.randomBytes(3).toString('hex');
  return `CareAI_${sanitize(doctorName)}_${sanitize(patientName)}_${randomSuffix}`;
}

/**
 * Generate JWT token for Jitsi authentication (optional, for self-hosted Jitsi)
 */
export function generateJitsiJWT(
  roomName: string,
  userId: string,
  displayName: string,
  isDoctor: boolean
): string {
  // For public Jitsi, JWT is not required
  // This function is here for future self-hosted Jitsi implementation
  return '';
}

/**
 * Calculate available video slots for a given day
 * Respects 15-minute duration and 10-minute gaps
 */
export function calculateVideoSlots(
  startTime: string, // Format: "HH:MM"
  endTime: string,   // Format: "HH:MM"
  existingBookings: Array<{ time: string; consultationType: string }>
): string[] {
  const slots: string[] = [];
  
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  let currentMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  // Video slots should end at least 15 minutes before availability ends
  const effectiveEnd = endMinutes - VIDEO_CONSULTATION_DURATION;
  
  while (currentMinutes <= effectiveEnd) {
    const hours = Math.floor(currentMinutes / 60);
    const minutes = currentMinutes % 60;
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    
    // Check if this slot conflicts with any existing booking
    const isConflicting = existingBookings.some(booking => {
      const [bookingHour, bookingMinute] = booking.time.split(':').map(Number);
      const bookingStart = bookingHour * 60 + bookingMinute;
      
      if (booking.consultationType === 'video') {
        // Video booking blocks 25 minutes (15 + 10 gap)
        const bookingEnd = bookingStart + VIDEO_TOTAL_BLOCK;
        // Check if current slot overlaps with booking block
        return currentMinutes >= bookingStart && currentMinutes < bookingEnd;
      } else {
        // In-person booking - assume 30 minutes default
        const bookingEnd = bookingStart + 30;
        // Video slot needs clear 25-minute window
        const slotEnd = currentMinutes + VIDEO_TOTAL_BLOCK;
        return !(slotEnd <= bookingStart || currentMinutes >= bookingEnd);
      }
    });
    
    if (!isConflicting) {
      slots.push(timeStr);
    }
    
    // Move to next potential slot (15-minute intervals)
    currentMinutes += 15;
  }
  
  return slots;
}

/**
 * Calculate available in-person slots for a given day
 * Must not conflict with video slots (15 + 10 gap)
 */
export function calculateInPersonSlots(
  startTime: string,
  endTime: string,
  existingBookings: Array<{ time: string; consultationType: string }>
): string[] {
  const slots: string[] = [];
  
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  let currentMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  // In-person slots should end at least 30 minutes before availability ends (assuming 30-min appointments)
  const effectiveEnd = endMinutes - 30;
  
  while (currentMinutes <= effectiveEnd) {
    const hours = Math.floor(currentMinutes / 60);
    const minutes = currentMinutes % 60;
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    
    // Check if this slot conflicts with any existing booking
    const isConflicting = existingBookings.some(booking => {
      const [bookingHour, bookingMinute] = booking.time.split(':').map(Number);
      const bookingStart = bookingHour * 60 + bookingMinute;
      
      if (booking.consultationType === 'video') {
        // Video booking blocks 25 minutes
        const videoBlockEnd = bookingStart + VIDEO_TOTAL_BLOCK;
        // In-person assumes 30 minutes
        const slotEnd = currentMinutes + 30;
        return !(slotEnd <= bookingStart || currentMinutes >= videoBlockEnd);
      } else {
        // In-person booking - assume 30 minutes
        const bookingEnd = bookingStart + 30;
        const slotEnd = currentMinutes + 30;
        return !(slotEnd <= bookingStart || currentMinutes >= bookingEnd);
      }
    });
    
    if (!isConflicting) {
      slots.push(timeStr);
    }
    
    // Move to next potential slot (30-minute intervals for in-person)
    currentMinutes += 30;
  }
  
  return slots;
}

/**
 * Check if a proposed slot creates a conflict
 */
export function checkSlotConflict(
  proposedTime: string,
  proposedType: 'video' | 'in-person',
  existingBookings: Array<{ time: string; consultationType: string }>
): { hasConflict: boolean; reason?: string } {
  const [proposedHour, proposedMinute] = proposedTime.split(':').map(Number);
  const proposedStart = proposedHour * 60 + proposedMinute;
  const proposedEnd = proposedType === 'video' 
    ? proposedStart + VIDEO_TOTAL_BLOCK 
    : proposedStart + 30;
  
  for (const booking of existingBookings) {
    const [bookingHour, bookingMinute] = booking.time.split(':').map(Number);
    const bookingStart = bookingHour * 60 + bookingMinute;
    const bookingEnd = booking.consultationType === 'video'
      ? bookingStart + VIDEO_TOTAL_BLOCK
      : bookingStart + 30;
    
    // Check for overlap
    if (!(proposedEnd <= bookingStart || proposedStart >= bookingEnd)) {
      return {
        hasConflict: true,
        reason: `Conflicts with existing ${booking.consultationType} appointment at ${booking.time}`
      };
    }
  }
  
  return { hasConflict: false };
}

/**
 * Format time for display
 */
export function formatTimeDisplay(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

/**
 * Calculate consultation end time
 */
export function calculateEndTime(startTime: string, consultationType: 'video' | 'in-person'): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const duration = consultationType === 'video' ? VIDEO_CONSULTATION_DURATION : 30;
  
  let endMinutes = hours * 60 + minutes + duration;
  const endHours = Math.floor(endMinutes / 60) % 24;
  endMinutes = endMinutes % 60;
  
  return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}

/**
 * Check if current time is within consultation window
 */
export function isWithinConsultationWindow(
  scheduledTime: Date,
  maxDuration: number = VIDEO_CONSULTATION_DURATION
): boolean {
  const now = new Date();
  const endTime = new Date(scheduledTime.getTime() + maxDuration * 60 * 1000);
  
  // Allow joining 5 minutes early
  const earlyJoinTime = new Date(scheduledTime.getTime() - 5 * 60 * 1000);
  
  return now >= earlyJoinTime && now <= endTime;
}

/**
 * Calculate remaining time in consultation
 */
export function calculateRemainingTime(
  startTime: Date,
  maxDuration: number = VIDEO_CONSULTATION_DURATION
): number {
  const now = new Date();
  const endTime = new Date(startTime.getTime() + maxDuration * 60 * 1000);
  const remaining = Math.max(0, Math.floor((endTime.getTime() - now.getTime()) / 1000));
  return remaining; // Returns seconds
}
