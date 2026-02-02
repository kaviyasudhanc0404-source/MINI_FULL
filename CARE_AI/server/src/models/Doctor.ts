import mongoose, { Document, Schema } from 'mongoose';

export interface ICertification {
  name: string;
  issuedBy: string;
  issuedDate: Date;
  expiryDate?: Date;
  certificateUrl?: string;
  isValidated: boolean;
  validatedBy?: mongoose.Types.ObjectId; // references admin User
  validatedAt?: Date;
  rejectionReason?: string;
}

export interface IEducation {
  degree: string;
  institution: string;
  graduationYear: number;
  isValidated: boolean;
  validatedBy?: mongoose.Types.ObjectId; // references admin User
  validatedAt?: Date;
  rejectionReason?: string;
}

export interface IDoctor extends Document {
  user: mongoose.Types.ObjectId; // references User
  specialization: string;
  experience: number;
  fee: number;
  rating: number;
  phone?: string;
  address?: string;
  bio?: string;
  availability?: Array<{
    day: string;
    enabled: boolean;
    start: string;
    end: string;
  }>;
  education: IEducation[];
  certifications: ICertification[];
  languages: string[];
  isApproved: boolean; // Overall approval status
  approvedBy?: mongoose.Types.ObjectId; // references admin User
  approvedAt?: Date;
  rejectionReason?: string;
  canWork: boolean; // Derived field - true only if approved and has validated certifications
}

const CertificationSchema = new Schema<ICertification>({
  name: { type: String, required: true },
  issuedBy: { type: String, required: true },
  issuedDate: { type: Date, required: true },
  expiryDate: { type: Date },
  certificateUrl: { type: String },
  isValidated: { type: Boolean, default: false },
  validatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  validatedAt: { type: Date },
  rejectionReason: { type: String }
});

const EducationSchema = new Schema<IEducation>({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  graduationYear: { type: Number, required: true },
  isValidated: { type: Boolean, default: false },
  validatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  validatedAt: { type: Date },
  rejectionReason: { type: String }
});

const DoctorSchema = new Schema<IDoctor>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, required: true },
    experience: { type: Number, default: 0 },
    fee: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    phone: { type: String },
    address: { type: String },
    bio: { type: String },
    availability: [{
      day: { type: String },
      enabled: { type: Boolean, default: false },
      start: { type: String },
      end: { type: String }
    }],
    education: [EducationSchema],
    certifications: [CertificationSchema],
    languages: [{ type: String }],
    isApproved: { type: Boolean, default: false },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectionReason: { type: String },
    canWork: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Doctor = mongoose.model<IDoctor>('Doctor', DoctorSchema);


