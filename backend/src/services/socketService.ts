import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User';

let io: Server;

export const initSocket = (httpServer: HttpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || '*', // Adjust for production
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket: Socket) => {
        // Authenticate socket connection if token provided in handshake
        try {
            const raw = (socket.handshake.auth && socket.handshake.auth.token) || (socket.handshake.headers && socket.handshake.headers.authorization);
            let token: string | undefined;
            if (raw && typeof raw === 'string' && raw.startsWith('Bearer ')) token = raw.split(' ')[1];
            else if (raw && typeof raw === 'string') token = raw;
            else if (raw && typeof raw === 'object' && (raw as any).token) {
                const t = (raw as any).token as string;
                token = t.startsWith('Bearer ') ? t.split(' ')[1] : t;
            }

            if (token) {
                const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
                if (decoded && decoded.id) {
                    // attach user id to socket and join a personal room
                    (socket as any).data = (socket as any).data || {};
                    (socket as any).data.userId = decoded.id;
                    socket.join(`user_${decoded.id}`);

                    // Persist lastActive as now for this user
                    try {
                        User.findByIdAndUpdate(decoded.id, { lastActive: new Date() } as any).catch(() => { });
                    } catch (e) { }
                }
            }
        } catch (e) {
            // invalid token - allow connection but without user association
        }

        console.log('Client connected:', socket.id);

        socket.on('join_group', (groupId: string) => {
            socket.join(groupId);
            // Build presence snapshot for this group and send to the joining socket
            try {
                const socketsInRoom = io.sockets.adapter.rooms.get(groupId) || new Set<string>();
                const userIds = new Set<string>();
                socketsInRoom.forEach(sid => {
                    const s = io.sockets.sockets.get(sid as any) as any;
                    if (s && s.data && s.data.userId) userIds.add(s.data.userId.toString());
                });
                // Send snapshot to joining socket
                socket.emit('presence_snapshot', { userIds: Array.from(userIds) });

                // Broadcast that this user has joined (if identified)
                const joiningUser = (socket as any).data?.userId;
                if (joiningUser) {
                    io.to(groupId).emit('presence_update', { userId: joiningUser, status: 'online' });
                }
            } catch (e) {
                // ignore
            }
        });

        socket.on('leave_group', (groupId: string) => {
            try {
                const leavingUser = (socket as any).data?.userId;
                if (leavingUser) {
                    io.to(groupId).emit('presence_update', { userId: leavingUser, status: 'offline' });
                }
            } catch (e) { }
            socket.leave(groupId);
        });

        socket.on('send_message', (data: { groupId: string, message: any }) => {
            // Broadcast to everyone in group including sender
            io.to(data.groupId).emit('receive_message', data.message);
        });

        socket.on('disconnect', () => {
            try {
                const leavingUser = (socket as any).data?.userId;
                if (leavingUser) {
                    // Emit offline to all joined rooms except the auto socket room and user room
                    const rooms = Array.from(socket.rooms || []);
                    rooms.forEach(r => {
                        if (r === socket.id) return;
                        if (typeof r === 'string' && r.startsWith('user_')) return;
                        io.to(r).emit('presence_update', { userId: leavingUser, status: 'offline' });
                    });
                    // Persist lastActive as now on disconnect
                    try {
                        User.findByIdAndUpdate(leavingUser, { lastActive: new Date() } as any).catch(() => { });
                    } catch (e) { }
                }
            } catch (e) { }
            // console.log('Client disconnected:', socket.id);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};
