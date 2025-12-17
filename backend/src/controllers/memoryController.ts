import { Request, Response } from 'express';
import Memory from '../models/Memory';
import { IUser } from '../models/User';

export const getGroupMemories = async (req: Request, res: Response) => {
    try {
        const memories = await Memory.find({ group: req.params.groupId as any })
            .populate('user', 'username avatar')
            .sort({ createdAt: -1 });
        res.json(memories);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createMemory = async (req: Request, res: Response) => {
    const { groupId, content, type } = req.body;

    try {
        const user = req.user as IUser;
        const memory = new Memory({
            group: groupId,
            user: user?._id,
            content,
            type: type || 'note',
        });

        await memory.save();
        await memory.populate('user', 'username avatar');
        res.status(201).json(memory);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteMemory = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const memory = await Memory.findById(req.params.id);

        if (memory) {
            if (memory.user.toString() !== (user?._id as any).toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            await memory.deleteOne();
            res.json({ message: 'Memory deleted' });
        } else {
            res.status(404).json({ message: 'Memory not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
