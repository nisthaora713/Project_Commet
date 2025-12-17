import mongoose, { Schema, Document } from 'mongoose';

export interface IMemory extends Document {
    group: mongoose.Schema.Types.ObjectId;
    user: mongoose.Schema.Types.ObjectId;
    content: string;
    type: 'note' | 'memory';
    attachments?: string[];
    createdAt: Date;
}

const MemorySchema: Schema = new Schema({
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ['note', 'memory'], default: 'note' },
    attachments: [{ type: String }],
}, { timestamps: true });

export default mongoose.model<IMemory>('Memory', MemorySchema);
