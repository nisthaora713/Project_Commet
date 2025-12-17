import React, { useContext } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { NotificationContext } from '../../context/NotificationContext';
import { getHabits } from '../../services/habitService';

type Habit = {
  _id?: string;
  title?: string;
  description?: string;
  reminderTime?: string; // 'HH:MM'
  frequency?: string;
  specificDay?: string;
};


const NotificationManager: React.FC = () => {
  const { user } = useAuth();
  const notificationCtx = useContext(NotificationContext);
  if (!notificationCtx) throw new Error('NotificationContext not found');
  const { notifications, insertNotification } = notificationCtx;

  const [habits, setHabits] = React.useState<Habit[]>([]);
  const habitsRef = React.useRef<Habit[]>([]);
  const checkedRemindersRef = React.useRef<Set<string>>(new Set());

  // keep ref in sync for intervals
  React.useEffect(() => {
    habitsRef.current = habits;
  }, [habits]);

  const fetchHabits = React.useCallback(async () => {
    try {
      const data = await getHabits();
      setHabits((data as Habit[]) || []);
    } catch (err) {
      console.error('Silent fail: could not fetch habits for alerts', err);
    }
  }, []);

  const checkAlerts = React.useCallback(() => {
    const currentHabits = habitsRef.current || [];
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });

    currentHabits.forEach(habit => {
      if (!habit?.reminderTime || !habit._id) return;
      
      // Create unique key for this reminder check
      const reminderKey = `${habit._id}-${currentHour}-${currentMinute}`;
      
      // Skip if we already checked this reminder
      if (checkedRemindersRef.current.has(reminderKey)) return;

      const [h, m] = (habit.reminderTime || '').split(':').map(Number);
      if (h === currentHour && m === currentMinute) {
        if (
          habit.frequency === 'daily' ||
          habit.frequency === 'Daily' ||
          (habit.frequency === 'weekly' && habit.specificDay === currentDay)
        ) {
          // Mark as checked to avoid duplicates
          checkedRemindersRef.current.add(reminderKey);
          
          // Clean up old keys (keep only current hour)
          checkedRemindersRef.current = new Set(
            Array.from(checkedRemindersRef.current).filter(k => k.endsWith(`-${currentHour}-${currentMinute}`))
          );

              // Insert a local reminder notification into context so UI updates immediately
              insertNotification({
                type: 'reminder',
                title: `Reminder: ${habit.title}`,
                message: habit.description || 'Time for your habit!',
                isRead: false,
                createdAt: new Date().toISOString(),
                metadata: { habitId: habit._id }
              });

              // Also show browser notification if enabled
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(`Time for ${habit.title}!`, {
                  body: habit.description || 'Consistency is key.',
                  icon: '/commetlogo.svg'
                });
              }
        }
      }
    });
  }, [insertNotification]);

  // We no longer listen to socket here; NotificationContext handles socket inserts.

  React.useEffect(() => {
    if (!user) return;

    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission().catch(() => {});
    }

    fetchHabits();

    // Check for reminders every minute
    const intervalId = setInterval(checkAlerts, 60 * 1000);
    
    // Refresh habits every 5 minutes
    const refreshInterval = setInterval(fetchHabits, 5 * 60 * 1000);

    // NotificationContext will insert socket notifications; no socket registration needed here.

    return () => {
      clearInterval(intervalId);
      clearInterval(refreshInterval);
      // nothing to clean up for sockets here
    };
  }, [user, fetchHabits, checkAlerts]);

  // Show browser notifications when new reminder notifications are added to context
  const prevNotifsRef = React.useRef<string[]>([]);
  React.useEffect(() => {
    const prevIds = prevNotifsRef.current;
    const currentIds = notifications.map((n: typeof notifications[0]) => n._id);
    const newIds = currentIds.filter((id: string | undefined) => id && !prevIds.includes(id)) as string[];

    if (newIds.length > 0) {
      const newItems = notifications.filter((n: typeof notifications[0]) => newIds.includes(n._id || ''));
      newItems.forEach((n: typeof newItems[0]) => {
        if (n.type === 'reminder') {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(n.title, { body: n.message || '', icon: '/commetlogo.svg' });
          }
        }
      });
    }

    prevNotifsRef.current = currentIds;
  }, [notifications]);

  return null;
};

export default NotificationManager;
