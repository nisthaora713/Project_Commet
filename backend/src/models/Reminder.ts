import mongoose, { Schema, Document } from 'mongoose';

export interface IReminder extends Document {
    user: mongoose.Schema.Types.ObjectId;
    habit: mongoose.Schema.Types.ObjectId;
    message: string;
    scheduledTime: Date;
    createdBy: mongoose.Schema.Types.ObjectId; // Can be self or partner
    isRead: boolean;
    createdAt: Date;
}

const ReminderSchema: Schema = new Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
    message: { type: String, required: true },
    scheduledTime: { type: Date, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isRead: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model<IReminder>('Reminder', ReminderSchema);
