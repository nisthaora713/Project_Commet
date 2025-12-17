
import { Request, Response } from 'express';
import Notification from '../models/Notification';

export const getNotifications = async (req: Request, res: Response) => {
    try {
        const notifications = await Notification.find({ recipient: (req as any).user.userId })
            .sort({ createdAt: -1 })
            .limit(20);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notifications' });
    }
};

export const markAsRead = async (req: Request, res: Response) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
        res.json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating notification' });
    }
};

export const deleteNotification = async (req: Request, res: Response) => {
    try {
        await Notification.findByIdAndDelete(req.params.id);
        res.json({ message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting notification' });
    }
};

export const createNotification = async (req: Request, res: Response) => {
    try {
        const { title, message, type, link, metadata, isRead } = req.body;
        const userId = (req as any).user.userId;
        
        // If recipientId is provided (for admin/system), use it. Otherwise use current user
        const recipientId = req.body.recipientId || userId;
        
        const notification = new Notification({
            recipient: recipientId,
            title,
            message,
            type: type || 'system',
            link,
            metadata: metadata || {},
            isRead: isRead ?? false
        });
        await notification.save();
        res.status(201).json(notification);
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({ message: 'Error creating notification' });
    }
};
