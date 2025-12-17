import { Request, Response } from 'express';
import Reminder from '../models/Reminder';
import { IUser } from '../models/User';
import { getIO } from '../services/socketService';

export const getUserReminders = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const reminders = await Reminder.find({ user: user?._id as any })
            .populate('habit', 'title')
            .populate('createdBy', 'username')
            .sort({ scheduledTime: 1 });
        res.json(reminders);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createReminder = async (req: Request, res: Response) => {
    const { userId, habitId, message, scheduledTime } = req.body;

    try {
        const user = req.user as IUser;
        const reminder: any = await Reminder.create({
            user: userId || user?._id,
            habit: habitId,
            message,
            scheduledTime,
            createdBy: user?._id,
        } as any);

        // Calculate delay until scheduled time
        const now = new Date();
        const scheduled = new Date(scheduledTime);
        const delayMs = scheduled.getTime() - now.getTime();

        // If scheduled time is in the future, set a timeout to emit the reminder
        if (delayMs > 0) {
            setTimeout(async () => {
                try {
                    const io = getIO();
                    const reminderData: any = await Reminder.findById(reminder._id).populate('habit', 'title');
                    
                    // Emit to the specific user's socket room
                    const targetUserId = userId || user?._id?.toString();
                    io.to(`user_${targetUserId}`).emit('reminder_alert', {
                        reminderId: reminder._id,
                        message,
                        habitTitle: reminderData?.habit?.title || 'Your Habit',
                        scheduledTime
                    });
                } catch (e) {
                    console.error('Error emitting reminder:', e);
                }
            }, delayMs);
        }

        res.status(201).json(reminder);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const markReminderRead = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const reminder = await Reminder.findById(req.params.id);

        if (reminder) {
            if (reminder.user.toString() !== (user?._id as any).toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            reminder.isRead = true;
            await reminder.save();
            res.json(reminder);
        } else {
            res.status(404).json({ message: 'Reminder not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Trigger a reminder immediately (for testing or manual trigger)
export const triggerReminder = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const reminder = await Reminder.findById(req.params.id).populate('habit', 'title');

        if (!reminder) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        if (reminder.user.toString() !== (user?._id as any).toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Emit reminder alert via socket
        const io = getIO();
        io.to(`user_${user._id?.toString()}`).emit('reminder_alert', {
            reminderId: reminder._id,
            message: reminder.message,
            habitTitle: (reminder as any)?.habit?.title || 'Your Habit',
            scheduledTime: reminder.scheduledTime,
            isManual: true
        });

        res.json({ message: 'Reminder triggered', reminder });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
