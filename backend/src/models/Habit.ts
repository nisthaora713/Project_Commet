import mongoose, { Schema, Document } from 'mongoose';

export interface IHabit extends Document {
    user: mongoose.Schema.Types.ObjectId;
    title: string;
    description?: string;
    frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    targetDuration?: number; // in minutes
    completedDates: Date[];
    streak: number;
    createdAt: Date;
}

const HabitSchema: Schema = new Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'custom'], default: 'daily' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
    targetDuration: { type: Number },
    completedDates: [{ type: Date }],
    streak: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model<IHabit>('Habit', HabitSchema);
