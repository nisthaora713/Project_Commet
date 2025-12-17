import { Request, Response } from 'express';
import Habit from '../models/Habit';
import { IUser } from '../models/User';

export const getHabits = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const habits = await Habit.find({ user: user?._id as any });
        res.json(habits);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createHabit = async (req: Request, res: Response) => {
    console.log('--- Create Habit Request Start ---');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    const { title, description, frequency, priority, targetDuration } = req.body;

    try {
        const user = req.user as IUser;
        console.log('Authenticated User ID:', user?._id);

        if (!user) {
            console.error('User not found in request');
            return res.status(401).json({ message: 'User authentication failed' });
        }

        const habit = new Habit({
            user: user._id,
            title,
            description,
            frequency,
            priority,
            targetDuration,
        });

        console.log('Habit Object to Save:', habit);

        const createdHabit = await habit.save();
        console.log('Habit Created Successfully:', createdHabit._id);
        res.status(201).json(createdHabit);
    } catch (error: any) {
        console.error('--- Create Habit Error ---');
        console.error('Error Name:', error.name);
        console.error('Error Message:', error.message);
        if (error.errors) {
            console.error('Validation Errors:', JSON.stringify(error.errors, null, 2));
        }
        res.status(500).json({ message: error.message, details: error.errors });
    } finally {
        console.log('--- Create Habit Request End ---');
    }
};

export const updateHabit = async (req: Request, res: Response) => {
    const { title, description, frequency, targetDuration } = req.body;

    try {
        const user = req.user as IUser;
        const habit = await Habit.findById(req.params.id);

        if (habit) {
            if (habit.user.toString() !== (user?._id as any).toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            habit.title = title || habit.title;
            habit.description = description || habit.description;
            habit.frequency = frequency || habit.frequency;
            habit.targetDuration = targetDuration || habit.targetDuration;

            const updatedHabit = await habit.save();
            res.json(updatedHabit);
        } else {
            res.status(404).json({ message: 'Habit not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteHabit = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const habit = await Habit.findById(req.params.id);

        if (habit) {
            if (habit.user.toString() !== (user?._id as any).toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            await habit.deleteOne();
            res.json({ message: 'Habit removed' });
        } else {
            res.status(404).json({ message: 'Habit not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
