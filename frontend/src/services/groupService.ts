import api from './api';

export const getGroups = async () => {
    const response = await api.get('/groups');
    return response.data;
};

import type { Protocol } from '../types/api';

export const createGroup = async (groupData: { name: string, description: string, initialProtocol?: Protocol, initialMission?: string, initialMicrotasks?: string[] }) => {
    const response = await api.post('/groups', groupData);
    return response.data;
};

export const joinGroup = async (groupId: string) => {
    const response = await api.post('/groups/join', { groupId });
    return response.data;
};

export const addMember = async (groupId: string, uniqueId: string) => {
    const response = await api.post('/groups/add-member', { groupId, uniqueId });
    return response.data;
};

export const getGroupDetails = async (groupId: string) => {
    const response = await api.get(`/groups/${groupId}`);
    return response.data;
};

export const getGroupChat = async (groupId: string) => {
    // return []; // Placeholder until backend is ready
    const response = await api.get(`/groups/${groupId}/chat`);
    return response.data;
};

export const sendGroupMessage = async (groupId: string, message: string) => {
    const response = await api.post(`/groups/${groupId}/chat`, { message });
    return response.data;
};

export const getGroupChallenges = async (groupId: string) => {
    const response = await api.get(`/groups/${groupId}/challenges`);
    return response.data;
};

export const addGroupChallenge = async (groupId: string, title: string) => {
    const response = await api.post(`/groups/${groupId}/challenges`, { title });
    return response.data;
};

export const deleteGroup = async (groupId: string) => {
    const response = await api.delete(`/groups/${groupId}`);
    return response.data;
};

export const updateGroup = async (groupId: string, data: { name?: string, description?: string }) => {
    const response = await api.put(`/groups/${groupId}`, data);
    return response.data;
};

export const kickMember = async (groupId: string, memberId: string) => {
    const response = await api.post(`/groups/${groupId}/kick`, { memberId });
    return response.data;
};

export const assignGroupHabit = async (groupId: string, habitData: { name: string, frequency: string, duration: number }) => {
    const response = await api.post(`/groups/${groupId}/assign-habit`, habitData);
    return response.data;
};

export const syncGroupHabit = async (groupId: string) => {
    const response = await api.post(`/groups/${groupId}/sync-habit`, {});
    return response.data;
};

export const completeGroupChallenge = async (groupId: string, challengeId: string) => {
    const response = await api.post(`/groups/${groupId}/challenges/${challengeId}/complete`, {});
    return response.data;
};

export const uploadProof = async (groupId: string, challengeId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`/groups/${groupId}/challenges/${challengeId}/proofs`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const sendInvite = async (recipientIdOrUniqueId: string, groupId: string) => {
    const response = await api.post('/invitations/send', { recipientId: recipientIdOrUniqueId, groupId });
    return response.data;
};

export const getMyInvites = async () => {
    const response = await api.get('/invitations/my');
    return response.data;
};

export const respondToInvite = async (inviteId: string, status: 'accepted' | 'rejected') => {
    const response = await api.post('/invitations/respond', { inviteId, status });
    return response.data;
};

