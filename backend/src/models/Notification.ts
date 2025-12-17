
import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
    recipient: mongoose.Types.ObjectId;
    type: 'alert' | 'ping' | 'system' | 'reminder' | 'invitation';
    title: string;
    message: string;
    link?: string;
    metadata?: {
        habitId?: string;
        groupId?: string;
        senderId?: string;
        [key: string]: any;
    };
    isRead: boolean;
    createdAt: Date;
}

const NotificationSchema: Schema = new Schema({
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['alert', 'ping', 'system', 'reminder', 'invitation'], default: 'system' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    metadata: { type: Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false }
}, {
    timestamps: true
});

export default mongoose.model<INotification>('Notification', NotificationSchema);
