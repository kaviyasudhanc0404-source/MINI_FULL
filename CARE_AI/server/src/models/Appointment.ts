import mongoose, { Document, Schema } from 'mongoose';

export type ConsultationType = 'video' | 'in-person' | 'phone';

export interface IAppointment extends Document {
  patient: mongoose.Types.ObjectId; // User
  doctor: mongoose.Types.ObjectId; // Doctor
  preferredDate: string; // ISO date (YYYY-MM-DD)
  preferredTime: string; // HH:mm
  consultationType: ConsultationType;
  symptoms?: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    consultationType: { type: String, enum: ['video', 'in-person', 'phone'], required: true },
    symptoms: String,
    notes: String,
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);


