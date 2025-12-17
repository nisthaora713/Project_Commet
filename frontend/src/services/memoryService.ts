import api from './api';

export const getGroupMemories = async (groupId: string) => {
    const response = await api.get(`/memories/${groupId}`);
    return response.data;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createMemory = async (memoryData: any) => {
    const response = await api.post('/memories', memoryData);
    return response.data;
};

export const deleteMemory = async (id: string) => {
    const response = await api.delete(`/memories/${id}`);
    return response.data;
};
