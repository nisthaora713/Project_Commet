import mongoose, { Schema, Document } from 'mongoose';

export interface IMicrotask {
    title: string;
    description?: string;
    submittedBy: {
        userId: mongoose.Schema.Types.ObjectId;
        status: 'pending' | 'approved' | 'rejected';
        submittedAt: Date;
    }[];
    proofs: {
        user: mongoose.Schema.Types.ObjectId;
        url: string; // File or video URL
        type: string; // 'video' or 'file'
        timestamp: Date;
        status: 'pending' | 'approved' | 'rejected';
    }[];
}

export interface IGroup extends Document {
    name: string;
    description?: string;
    objective?: string; // main objective of the group (running, studying, project...)
    members: mongoose.Schema.Types.ObjectId[];
    habits: mongoose.Schema.Types.ObjectId[]; // Shared habits
    admin: mongoose.Schema.Types.ObjectId;
    leader: mongoose.Schema.Types.ObjectId; // Explicit leader role (often same as admin)
    microtasks: IMicrotask[];
    commonHabitId?: mongoose.Schema.Types.ObjectId;
    memberPoints: { userId: mongoose.Schema.Types.ObjectId; points: number }[];
    xp: number;
    level: number;
    createdAt: Date;
}

// Roles Schema
const RoleSchema = new Schema({
    name: { type: String, required: true },
    color: { type: String, default: '#54ACBF' },
    permissions: [{ type: String }],
    isDefault: { type: Boolean, default: false }
});

// Resource Schema
const ResourceSchema = new Schema({
    title: { type: String, required: true },
    type: { type: String, enum: ['link', 'file'], required: true },
    url: { type: String, required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
});

const GroupSchema: Schema = new Schema({
    name: { type: String, required: true },
    description: { type: String },
    objective: { type: String },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    habits: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Habit' }],
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Dynamic Roles
    roles: [RoleSchema],
    memberRoles: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        roleId: { type: mongoose.Schema.Types.ObjectId }
    }],

    challenges: [{
        title: String,
        description: String,
        submittedBy: [{
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
            submittedAt: { type: Date, default: Date.now }
        }],
        proofs: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            url: { type: String },
            type: { type: String, default: 'video' },
            timestamp: { type: Date, default: Date.now },
            status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
        }]
    }],

    microtasks: [{
        title: { type: String, required: true },
        description: { type: String },
        submittedBy: [{
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
            submittedAt: { type: Date, default: Date.now }
        }],
        proofs: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            url: { type: String },
            type: { type: String, default: 'file' },
            timestamp: { type: Date, default: Date.now },
            status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
        }]
    }],

    commonHabitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' },

    // Track leaderboard points per member
    memberPoints: [{ userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, points: { type: Number, default: 0 } }],

    // XP & Leveling
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },

    // Resources
    resources: [ResourceSchema],

    chat: [{
        senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        senderName: String,
        content: String,
        timestamp: { type: Date, default: Date.now }
    }],
}, { timestamps: true });

export default mongoose.model<IGroup>('Group', GroupSchema);
