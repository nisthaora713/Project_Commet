import mongoose, { Schema, Document } from 'mongoose';

export interface IInvitation extends Document {
    sender: mongoose.Schema.Types.ObjectId;
    recipient: mongoose.Schema.Types.ObjectId; // User ID
    group: mongoose.Schema.Types.ObjectId;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
}

const InvitationSchema: Schema = new Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IInvitation>('Invitation', InvitationSchema);
