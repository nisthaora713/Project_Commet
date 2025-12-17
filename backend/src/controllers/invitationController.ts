import { Request, Response } from 'express';
import Invitation, { IInvitation } from '../models/Invitation';
import Group from '../models/Group';
import User, { IUser } from '../models/User';
import { getIO } from '../services/socketService';

// Send an invite
export const sendInvite = async (req: Request, res: Response) => {
    const { recipientId, groupId } = req.body;
    const user = req.user as IUser;

    try {
        const group: any = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        // Check permissions (Leader/Admin only)
        if (group.admin.toString() !== user._id.toString() && group.leader?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Only Squad Commander can recruit new members' });
        }
        // Resolve recipient as a User (allow passing either ObjectId or user's uniqueId)
        const recipientUser = await User.findOne({ $or: [{ _id: recipientId as any }, { uniqueId: recipientId }] });
        if (!recipientUser) return res.status(404).json({ message: 'Recipient user not found' });

        const recipientObjectId = recipientUser._id;

        const existingInvite = await Invitation.findOne({
            sender: user._id,
            recipient: recipientObjectId,
            group: groupId,
            status: 'pending'
        } as any);

        if (existingInvite) return res.status(400).json({ message: 'Invite already sent' });

        // Check if user is already in group
        if (group.members.includes(recipientObjectId)) {
            return res.status(400).json({ message: 'User already in squad' });
        }

        const invite = await Invitation.create({
            sender: user._id,
            recipient: recipientObjectId,
            group: groupId
        } as any);

        // Real-time Notification
        try {
            const io = getIO();
            // Emit to recipient's personal room if connected
            io.to(`user_${recipientObjectId.toString()}`).emit('new_invite', invite);
        } catch (e) {
            console.error('Socket error:', e);
        }

        res.status(201).json(invite);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get my invites
export const getMyInvites = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const invites = await Invitation.find({ recipient: user._id, status: 'pending' } as any)
            .populate('sender', 'username')
            .populate('group', 'name description level');
        res.json(invites);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Accept/Reject
export const respondToInvite = async (req: Request, res: Response) => {
    const { inviteId, status } = req.body; // status: 'accepted' | 'rejected'
    const user = req.user as IUser;

    try {
        const invite: any = await Invitation.findById(inviteId);
        if (!invite) return res.status(404).json({ message: 'Invitation not found' });

        if (invite.recipient.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        invite.status = status;
        await invite.save();

        if (status === 'accepted') {
            const group: any = await Group.findById(invite.group);
            if (group) {
                if (!group.members.includes(user._id)) {
                    group.members.push(user._id);
                    await group.save();
                }
            }
        }

        res.json({ message: `Invitation ${status}` });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
