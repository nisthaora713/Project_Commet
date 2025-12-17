import { Request, Response } from 'express';
import Group from '../models/Group';
import User, { IUser } from '../models/User';
import Habit from '../models/Habit';
import { getIO } from '../services/socketService';

export const createGroup = async (req: Request, res: Response) => {
    const { name, description, objective, initialProtocol, initialMission, initialMicrotasks } = req.body;

    try {
        const user = req.user as IUser;

        // 1. Instantiate Group (Do not save yet)
        const group: any = new Group({
            name,
            description,
            objective,
            admin: user?._id,
            leader: user?._id, // Auto-assign creator as leader
            members: [user?._id],
            xp: 0,
            level: 1,
            challenges: [],
            microtasks: [],
            habits: [],
            memberPoints: [{ userId: user?._id, points: 0 }]
        });

        // 2. Handle Initial Protocol
        if (initialProtocol) {
            const habit: any = await Habit.create({
                user: user._id,
                title: `${initialProtocol.name} (Squad Protocol)`,
                frequency: initialProtocol.frequency || 'daily',
                targetDuration: initialProtocol.duration || 10,
                completedDates: [],
                streak: 0
            } as any);

            group.commonHabitId = habit._id;
            group.habits.push(habit._id);
        }

        // 3. Handle Initial Mission / Microtasks
        // Support both legacy single mission and new microtasks array
        if (initialMission) {
            group.microtasks.push({
                title: initialMission,
                submittedBy: [],
                proofs: []
            });
        }

        // Initial Protocol handled above

        if (initialMicrotasks && Array.isArray(initialMicrotasks)) {
            initialMicrotasks.forEach((taskTitle: string) => {
                if (taskTitle && taskTitle.trim().length > 0) {
                    group.microtasks.push({
                        title: taskTitle,
                        submittedBy: [],
                        proofs: []
                    });
                }
            });
        }

        // 4. Save Group finally
        await group.save();

        res.status(201).json(group);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getGroups = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const groups = await Group.find({ members: user?._id as any });
        res.json(groups);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const joinGroup = async (req: Request, res: Response) => {
    const { groupId } = req.body;

    try {
        const group = await Group.findById(groupId);

        const user = req.user as IUser;
        if (group) {
            if (group.members.includes(user?._id as any)) {
                return res.status(400).json({ message: 'User already in group' });
            }

            group.members.push(user?._id as any);
            await group.save();
            res.json(group);
        } else {
            res.status(404).json({ message: 'Group not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const addMember = async (req: Request, res: Response) => {
    const { groupId, uniqueId } = req.body;

    try {
        const group = await Group.findById(groupId);
        const userToAdd = await User.findOne({ uniqueId });

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        if (!userToAdd) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = req.user as IUser;
        // Only admin/leader can add directly
        if (group.admin.toString() !== user._id.toString() && group.leader?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Only leader/admin can add members directly' });
        }

        // Check if user is already in the group
        if (group.members.includes(userToAdd._id as any)) {
            return res.status(400).json({ message: 'User already in group' });
        }

        group.members.push(userToAdd._id as any);
        // Initialize member points if missing
        const exists = group.memberPoints?.find((m: any) => m.userId.toString() === userToAdd._id.toString());
        if (!exists) {
            group.memberPoints.push({ userId: userToAdd._id, points: 0 } as any);
        }
        await group.save();

        res.json(group);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getGroupById = async (req: Request, res: Response) => {
    try {
        const group = await Group.findById(req.params.id)
            .populate('members', 'username email avatar')
            .populate('admin', 'username email');

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }
        res.json(group);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getGroupChat = async (req: Request, res: Response) => {
    try {
        const group: any = await Group.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }
        res.json(group.chat);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const sendGroupMessage = async (req: Request, res: Response) => {
    const { message } = req.body;
    try {
        const user = req.user as IUser;
        const group: any = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        const newMessage = {
            senderId: user._id,
            senderName: user.username,
            content: message,
            timestamp: new Date()
        };

        group.chat.push(newMessage);
        await group.save();

        // Update user's lastActive timestamp
        try {
            await User.findByIdAndUpdate(user._id, { lastActive: new Date() } as any);
        } catch (e) { }

        // Emit via socket if available
        try {
            const io = getIO();
            io.to(group._id.toString()).emit('receive_message', newMessage);
        } catch (e) {
            // ignore socket errors
        }

        res.json(newMessage);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const addGroupChallenge = async (req: Request, res: Response) => {
    const { groupId } = req.params;
    const { title } = req.body;
    try {
        const group: any = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        group.microtasks.push({ title, submittedBy: [], proofs: [] });
        await group.save();
        res.json(group);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const completeGroupChallenge = async (req: Request, res: Response) => {
    const { groupId, challengeId } = req.params;
    const user = req.user as IUser;

    try {
        const group: any = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        const challenge = group.microtasks.id(challengeId);
        if (!challenge) return res.status(404).json({ message: 'Microtask not found' });

        // Check if user has a proof submission for this microtask
        const userProof = challenge.proofs?.find((p: any) => p.user?.toString() === user._id.toString() && p.status === 'approved');
        if (!userProof) {
            return res.status(400).json({ message: 'You must submit and get your work approved before claiming points' });
        }

        // Check if already claimed points for this microtask
        const alreadyClaimed = challenge.submittedBy?.find((s: any) => s.userId.toString() === user._id.toString() && s.status === 'approved');
        if (alreadyClaimed) {
            return res.status(400).json({ message: 'You have already claimed points for this microtask' });
        }

        // Mark as approved submission (points claim)
        if (!challenge.submittedBy) challenge.submittedBy = [];
        challenge.submittedBy.push({
            userId: user._id,
            status: 'approved',
            submittedAt: new Date()
        } as any);

        // REWARD: XP to group
        const XP_REWARD = 50;
        group.xp = (group.xp || 0) + XP_REWARD;

        // Add points to user's leaderboard within group
        const POINTS_REWARD = 10; // configurable points per microtask
        if (!group.memberPoints) group.memberPoints = [];
        const mp = group.memberPoints.find((m: any) => m.userId.toString() === user._id.toString());
        if (mp) {
            mp.points = (mp.points || 0) + POINTS_REWARD;
        } else {
            group.memberPoints.push({ userId: user._id, points: POINTS_REWARD } as any);
        }

        // Update user's lastActive timestamp
        try {
            await User.findByIdAndUpdate(user._id, { lastActive: new Date() } as any);
        } catch (e) { }

        // LEVEL UP LOGIC
        const calculatedLevel = Math.floor(group.xp / 100) + 1;
        if (calculatedLevel > group.level) {
            group.level = calculatedLevel;
        }

        await group.save();
        res.json({ message: 'Points Claimed!', xpGained: XP_REWARD, pointsGained: POINTS_REWARD, group });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateGroup = async (req: Request, res: Response) => {
    try {
        const { groupId } = req.params;
        const { name, description } = req.body;

        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        const user = req.user as IUser;
        // Check permissions
        if (group.admin.toString() !== user._id.toString() &&
            group.leader?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        group.name = name || group.name;
        group.description = description || group.description;
        await group.save();
        res.json(group);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteGroup = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const group: any = await Group.findById(req.params.id);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        if (group.admin.toString() !== user._id.toString() && group.leader?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Only leader/admin can disband the group' });
        }

        await Group.findByIdAndDelete(req.params.id);
        res.json({ message: 'Group deleted' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const kickMember = async (req: Request, res: Response) => {
    try {
        const { groupId } = req.params;
        const { memberId } = req.body;
        const user = req.user as IUser;

        const group: any = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        // Permission check
        if (group.admin.toString() !== user._id.toString() && group.leader?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Only leader/admin can kick members' });
        }

        // Prevent kicking the admin
        if (group.admin.toString() === memberId) {
            return res.status(400).json({ message: 'Cannot remove admin' });
        }

        group.members = group.members.filter((m: any) => m.toString() !== memberId.toString());
        // Also remove memberPoints entry
        if (group.memberPoints) {
            group.memberPoints = group.memberPoints.filter((p: any) => p.userId.toString() !== memberId.toString());
        }

        await group.save();
        res.json({ message: 'Member removed', group });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Add proof (video/file) for a microtask
export const addChallengeProof = async (req: Request, res: Response) => {
    try {
        const { groupId, challengeId } = req.params;
        const user = req.user as IUser;

        const group: any = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        const challenge = group.microtasks.id(challengeId);
        if (!challenge) return res.status(404).json({ message: 'Microtask not found' });

        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const fileUrl = `/uploads/${req.file.filename}`;

        challenge.proofs = challenge.proofs || [];
        challenge.proofs.push({ user: user._id, url: fileUrl, type: 'video', status: 'pending', timestamp: new Date() });

        await group.save();

        // Update user's lastActive timestamp
        try {
            await User.findByIdAndUpdate(user._id, { lastActive: new Date() } as any);
        } catch (e) { }

        // Optionally emit socket event to group for new proof
        try {
            const io = getIO();
            io.to(group._id.toString()).emit('new_proof', { groupId, challengeId, proof: { user: user._id, url: fileUrl } });
        } catch (e) { }

        res.status(201).json({ message: 'Proof uploaded', url: fileUrl });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getGroupChallenges = async (req: Request, res: Response) => {
    try {
        const group = await Group.findById(req.params.id);
        res.json(group?.microtasks || []);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Assign a Habit as the "Group Protocol"
export const assignGroupHabit = async (req: Request, res: Response) => {
    const { groupId } = req.params;
    const { name, frequency, duration } = req.body;
    const user = req.user as IUser;

    try {
        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        // Security check: Only leader or admin can assign
        if (group.leader?.toString() !== user._id.toString() && group.admin?.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Only Commander can assign protocol' });
        }

        // Create a new Habit to serve as the "Template"
        const habit: any = await Habit.create({
            user: user._id,
            name: `${name} (Squad Protocol)`,
            frequency,
            duration,
            completedDates: [],
            streak: 0
        } as any);

        group.commonHabitId = habit._id as any;
        // visual only: add to habits array if not there
        if (!group.habits.includes(habit._id as any)) {
            group.habits.push(habit._id as any);
        }
        await group.save();

        res.json({ message: 'Protocol Assigned', habit });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Member syncs the protocol to their own dashboard
export const syncGroupHabit = async (req: Request, res: Response) => {
    const { groupId } = req.params;
    const user = req.user as IUser;

    try {
        const group = await Group.findById(groupId).populate('commonHabitId');
        if (!group || !group.commonHabitId) {
            return res.status(404).json({ message: 'No active protocol found for this squad' });
        }

        const templateHabit = group.commonHabitId as any;

        const newHabit: any = await Habit.create({
            user: user._id,
            name: templateHabit.name, // Keep the "Squad Protocol" name
            frequency: templateHabit.frequency,
            duration: templateHabit.duration,
            completedDates: [],
            streak: 0
        } as any);

        res.json({ message: 'Protocol Synced', habit: newHabit });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
