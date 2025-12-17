
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Habit from './models/Habit';
import User from './models/User';
import { createHabit } from './controllers/habitController';
import { Request, Response } from 'express';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/commet';

const runTest = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to DB');

        const user = await User.findOne();
        if (!user) {
            console.error('No user found to test with.');
            return;
        }

        console.log('Testing with user:', user.email);

        const req = {
            body: {
                title: 'Test Habit from Script',
                description: 'Testing creation',
                frequency: 'daily',
                priority: 'MEDIUM',
                targetDuration: 15
            },
            user: user
        } as unknown as Request;

        const res = {
            status: (code: number) => ({
                json: (data: any) => {
                    console.log(`Response Status: ${code}`);
                    console.log('Response Data:', JSON.stringify(data, null, 2));
                    return res;
                }
            }),
            json: (data: any) => {
                console.log('Response Data (Direct JSON):', JSON.stringify(data, null, 2));
                return res;
            }
        } as unknown as Response;

        await createHabit(req, res);

    } catch (error) {
        console.error('Test script error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
