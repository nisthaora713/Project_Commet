import request from 'supertest';
import { app } from '../src/index';
import mongoose from 'mongoose';
import Notification from '../src/models/Notification';

describe('Notifications CRUD', () => {
    let token: string;
    let userId: string;
    let createdId: string;

    beforeAll(async () => {
        // register a test user
        const res = await request(app)
            .post('/api/auth/register')
            .send({ username: 'testuser', email: `test+${Date.now()}@example.com`, password: 'password123' });

        expect(res.status).toBe(201);
        token = res.body.token;
        userId = res.body._id;
    }, 20000);

    afterAll(async () => {
        // cleanup created notifications and test user
        try {
            await Notification.deleteMany({});
            await mongoose.connection.db.collection('users').deleteOne({ _id: new mongoose.Types.ObjectId(userId) });
        } catch (e) {
            // ignore
        }
        // close mongoose connection if tests opened one
        try {
            await mongoose.disconnect();
        } catch {}
    });

    it('creates a notification', async () => {
        const payload = { recipientId: userId, title: 'Hello', message: 'Test message', type: 'alert' };
        const res = await request(app).post('/api/notifications').set('Authorization', `Bearer ${token}`).send(payload);
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('_id');
        createdId = res.body._id;
    }, 10000);

    it('fetches notifications and finds the created one', async () => {
        const res = await request(app).get('/api/notifications').set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);
        const items = res.body as any[];
        expect(items.find(i => i._id === createdId)).toBeTruthy();
    }, 10000);

    it('marks a notification as read', async () => {
        const res = await request(app).put(`/api/notifications/${createdId}/read`).set('Authorization', `Bearer ${token}`).send();
        expect(res.status).toBe(200);

        const check = await request(app).get('/api/notifications').set('Authorization', `Bearer ${token}`);
        const found = (check.body as any[]).find(i => i._id === createdId);
        expect(found).toBeTruthy();
        expect(found.isRead).toBe(true);
    }, 10000);

    it('deletes the notification', async () => {
        const res = await request(app).delete(`/api/notifications/${createdId}`).set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);

        const check = await request(app).get('/api/notifications').set('Authorization', `Bearer ${token}`);
        const found = (check.body as any[]).find(i => i._id === createdId);
        expect(found).toBeFalsy();
    }, 10000);
});
