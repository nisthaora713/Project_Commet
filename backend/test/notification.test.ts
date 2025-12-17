import request from 'supertest';
import { app } from '../src/index';

describe('Notifications API', () => {
    it('GET /api/notifications should require authentication (401)', async () => {
        const res = await request(app).get('/api/notifications');
        expect([401, 403]).toContain(res.status);
    }, 10000);
});
