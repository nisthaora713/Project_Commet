import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const connectSocket = (token?: string) => {
    if (socket && socket.connected) return socket;

    socket = io((import.meta.env.VITE_API_URL || 'http://localhost:5001') as string, {
        path: '/socket.io',
        auth: {
            token: token ? `Bearer ${token}` : undefined
        },
        transports: ['websocket']
    });

    socket.on('connect', () => {
        console.log('Socket connected', socket?.id);
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });

    return socket;
};

export const getSocket = () => socket;

export const joinGroupRoom = (groupId: string) => {
    if (!socket) return;
    socket.emit('join_group', groupId);
};

export const leaveGroupRoom = (groupId: string) => {
    if (!socket) return;
    socket.emit('leave_group', groupId);
};

export const onSocket = (event: string, cb: (...args: unknown[]) => void) => {
    if (!socket) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    socket.on(event, cb as any);
};

export const offSocket = (event: string, cb?: (...args: unknown[]) => void) => {
    if (!socket) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (cb) socket.off(event, cb as any);
    else socket.off(event);
};

export const emitSocket = (event: string, data?: unknown) => {
    if (!socket) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    socket.emit(event, data as any);
};

export const disconnectSocket = () => {
    if (!socket) return;
    socket.disconnect();
    socket = null;
};

export default {
    connectSocket,
    getSocket,
    joinGroupRoom,
    leaveGroupRoom,
    onSocket,
    offSocket,
    emitSocket,
    disconnectSocket
};
