import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';

export interface IUser extends Document {
    username: string;
    email: string;
    password?: string;
    googleId?: string;
    uniqueId: string;
    bio?: string;
    publicProfile: boolean;
    avatar?: string;
    lastActive?: Date;
    createdAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    googleId: { type: String },
    uniqueId: { type: String, unique: true },
    bio: { type: String, default: '' },
    publicProfile: { type: Boolean, default: true },
    avatar: { type: String },
    lastActive: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
}, { timestamps: false }); // timestamps is now handled manually for createdAt

UserSchema.pre<IUser>('save', async function () {
    if (!this.uniqueId) {
        this.uniqueId = nanoid(10);
    }

    if (!this.isModified('password') || !this.password) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password as string, salt);
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
