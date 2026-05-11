import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  title: string;
  instructor: string;
  duration: string;
  price: number; // Stored as number for razorpay math capability
  imageUrl?: string;
  isActive: boolean;
}

const CourseSchema: Schema = new Schema({
  title: { type: String, required: true },
  instructor: { type: String, required: true },
  duration: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String, required: false },
  isActive: { type: Boolean, default: true }
});

export const Course: Model<ICourse> = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
