import api from './api';

export const getHabits = async () => {
    const response = await api.get('/habits');
    return response.data;
};

import type { Habit } from '../types/api';

export const createHabit = async (habitData: Partial<Habit>) => {
    const response = await api.post('/habits', habitData);
    return response.data;
};

export const updateHabit = async (id: string, habitData: Partial<Habit>) => {
    const response = await api.put(`/habits/${id}`, habitData);
    return response.data;
};

export const deleteHabit = async (id: string) => {
    const response = await api.delete(`/habits/${id}`);
    return response.data;
};
