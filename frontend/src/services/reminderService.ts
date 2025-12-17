import api from './api';

export const getUserReminders = async () => {
    const response = await api.get('/reminders');
    return response.data;
};

export const createReminder = async (reminderData: { habitId: string; message: string; scheduledTime: string }) => {
    const response = await api.post('/reminders', reminderData);
    return response.data;
};

export const markReminderRead = async (id: string) => {
    const response = await api.put(`/reminders/${id}/read`);
    return response.data;
};

export const triggerReminder = async (id: string) => {
    const response = await api.post(`/reminders/${id}/trigger`);
    return response.data;
};
