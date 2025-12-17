
import React, { createContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { onSocket, offSocket } from '../services/socket';

export interface Notification {
    _id: string;
    type: 'reminder' | 'invitation' | 'alert' | 'system';
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    link?: string;
    metadata?: {
        habitId?: string;
        groupId?: string;
        senderId?: string;
    };
}

interface InvitePayload {
    _id?: string;
    group?: { _id?: string; name?: string };
    sender?: { _id?: string; username?: string };
    message?: string;
    createdAt?: string;
}

interface ReminderAlertPayload {
    _id?: string;
    habitTitle?: string;
    habitId?: string;
    message?: string;
}

interface NotificationContextType {
    notifications: Notification[];
    reminders: Notification[];
    invitations: Notification[];
    unreadCount: number;
    unreadReminderCount: number;
    unreadInvitationCount: number;
    fetchNotifications: () => Promise<void>;
    markRead: (id: string) => Promise<void>;
    deleteNotification: (id: string) => Promise<void>;
    insertNotification: (partial: Partial<Notification>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export { NotificationContext };

const API_BASE = 'http://localhost:5000/api';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    };

    const fetchNotifications = React.useCallback(async () => {
        if (!user) return;
        try {
            const response = await axios.get(`${API_BASE}/notifications`, {
                headers: getAuthHeaders()
            });

            const newNotifications: Notification[] = response.data;
            setNotifications(newNotifications);
            setUnreadCount(newNotifications.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    }, [user]);

    const addNotificationToState = (partial: Partial<Notification>) => {
        const id = partial._id || `local_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
        const newNotification: Notification = {
            _id: id,
            type: partial.type || 'system',
            title: partial.title || (partial.type === 'reminder' ? 'Reminder' : 'Notification'),
            message: partial.message || '',
            isRead: partial.isRead ?? false,
            createdAt: partial.createdAt || new Date().toISOString(),
            link: partial.link,
            metadata: partial.metadata || {}
        };

        setNotifications(prev => {
            if (prev.find(p => p._id === newNotification._id)) return prev;
            return [newNotification, ...prev].slice(0, 50);
        });

        setUnreadCount(prev => prev + (newNotification.isRead ? 0 : 1));
        
        // Persist to backend if it's a local notification (starts with 'local_')
        if (id.startsWith('local_')) {
            persistNotificationToBackend(newNotification);
        }
    };

    const persistNotificationToBackend = async (notification: Notification) => {
        if (!user) return;
        try {
            const response = await axios.post(`${API_BASE}/notifications`, {
                title: notification.title,
                message: notification.message,
                type: notification.type,
                link: notification.link,
                metadata: notification.metadata,
                isRead: notification.isRead
            }, {
                headers: getAuthHeaders()
            });
            
            // Update the local ID with the server ID
            setNotifications(prev => 
                prev.map(n => 
                    n._id === notification._id 
                        ? { ...n, _id: response.data._id } 
                        : n
                )
            );
        } catch (error) {
            console.error('Failed to persist notification to backend:', error);
        }
    };

    const markRead = async (id: string) => {
        try {
            await axios.put(`${API_BASE}/notifications/${id}/read`, {}, {
                headers: getAuthHeaders()
            });
            // Optimistic update
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark read:', error);
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            await axios.delete(`${API_BASE}/notifications/${id}`, {
                headers: getAuthHeaders()
            });
            setNotifications(prev => prev.filter(n => n._id !== id));
            setUnreadCount(prev => {
                const notif = notifications.find(n => n._id === id);
                return notif && !notif.isRead ? Math.max(0, prev - 1) : prev;
            });
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    // Fetch notifications on initial load
    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user, fetchNotifications]);

    // Poll for notifications every 15 seconds
    useEffect(() => {
        if (user) {
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = setInterval(fetchNotifications, 15000);
            return () => {
                if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
            };
        }
    }, [user, fetchNotifications]);

    // Socket listeners: when server pushes new notifications (invite, reminder), insert immediately into state
    useEffect(() => {
        if (!user) return;

        const handleNewInvite = (payload: unknown) => {
            try {
                // Map invite payload to Notification shape
                const p = payload as InvitePayload;
                const notification: Partial<Notification> = {
                    _id: p._id,
                    type: 'invitation',
                    title: p.group?.name ? `Invite: ${p.group.name}` : 'New Invitation',
                    message: p.message || `${p.sender?.username || 'Someone'} invited you to join.`,
                    isRead: false,
                    createdAt: p.createdAt || new Date().toISOString(),
                    metadata: { groupId: p.group?._id, senderId: p.sender?._id }
                };
                addNotificationToState(notification);
            } catch {
                // fallback to refetch if mapping fails
                fetchNotifications();
            }
        };

        const handleReminderAlert = (payload: unknown) => {
            try {
                const p = payload as ReminderAlertPayload;
                const notification: Partial<Notification> = {
                    _id: p._id,
                    type: 'reminder',
                    title: p.habitTitle ? `Reminder: ${p.habitTitle}` : 'Habit Reminder',
                    message: p.message || 'Time for your habit!',
                    isRead: false,
                    createdAt: new Date().toISOString(),
                    metadata: { habitId: p.habitId }
                };
                addNotificationToState(notification);
            } catch {
                fetchNotifications();
            }
        };

        try {
            onSocket('new_invite', handleNewInvite);
            onSocket('reminder_alert', handleReminderAlert);
        } catch {
            // socket may not be connected yet
        }

        return () => {
            try {
                offSocket('new_invite', handleNewInvite);
                offSocket('reminder_alert', handleReminderAlert);
            } catch {
                // Intentionally left empty: socket may not be connected yet
            }
        };
    }, [user, fetchNotifications]);

    // Filter notifications by type
    const reminders = notifications.filter(n => n.type === 'reminder');
    const invitations = notifications.filter(n => n.type === 'invitation');
    const unreadReminderCount = reminders.filter(n => !n.isRead).length;
    const unreadInvitationCount = invitations.filter(n => !n.isRead).length;

    return (
        <NotificationContext.Provider value={{ 
            notifications, 
            reminders,
            invitations,
            unreadCount, 
            unreadReminderCount,
            unreadInvitationCount,
            fetchNotifications, 
            markRead,
            deleteNotification,
            insertNotification: addNotificationToState
        }}>
            {children}
        </NotificationContext.Provider>
    );
};

// Removed useNotifications hook. It has been moved to a separate file.
