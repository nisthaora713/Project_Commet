import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

import { createServer } from 'http';
import { initSocket } from './services/socketService';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// Initialize Socket.io
initSocket(httpServer);

import authRoutes from './routes/authRoutes';
import habitRoutes from './routes/habitRoutes';
import groupRoutes from './routes/groupRoutes';
import adviceRoutes from './routes/adviceRoutes';
import memoryRoutes from './routes/memoryRoutes';
import reminderRoutes from './routes/reminderRoutes';
import notificationRoutes from './routes/notificationRoutes';
import invitationRoutes from './routes/invitationRoutes';

app.use(cors());
app.use(express.json());

// Serve uploads
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/advice', adviceRoutes);
app.use('/api/memories', memoryRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/invitations', invitationRoutes);

app.get('/', (req, res) => {
    res.send('Commet Server is running 🚀');
});

// Database Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/commet';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Export app and server for tests
export { app, httpServer };
