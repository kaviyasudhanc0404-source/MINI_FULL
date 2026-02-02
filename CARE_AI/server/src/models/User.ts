import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'patient' | 'doctor' | 'admin';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  specialization?: string;
  experience?: number;
  rating?: number;
  fee?: number;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
    avatar: String,
    phone: String,
    specialization: String,
    experience: Number,
    rating: Number,
    fee: Number,
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);


