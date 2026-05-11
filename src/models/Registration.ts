import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRegistration extends Document {
  fullName: string;
  email: string;
  courseId: mongoose.Types.ObjectId;
  status: 'Pending' | 'Active' | 'Cancelled';
  orderId?: string; // Razorpay specific order ID
  paymentId?: string; // Razorpay payment ID (populated on webhook)
  createdAt: Date;
}

const RegistrationSchema: Schema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, enum: ['Pending', 'Active', 'Cancelled'], default: 'Pending' },
  orderId: { type: String, required: false },
  paymentId: { type: String, required: false },
  createdAt: { type: Date, default: Date.now }
});

export const Registration: Model<IRegistration> = mongoose.models.Registration || mongoose.model<IRegistration>('Registration', RegistrationSchema);
