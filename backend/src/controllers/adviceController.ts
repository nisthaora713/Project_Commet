import { Request, Response } from 'express';
import Habit from '../models/Habit';
import { calculateConsistencyScore, generateAdvice } from '../utils/algorithm';
import { IUser } from '../models/User';

export const getMonthlyAdvice = async (req: Request, res: Response) => {
    try {
        const user = req.user as IUser;
        const habits = await Habit.find({ user: user?._id as any });
        const score = calculateConsistencyScore(habits as any);
        const advice = generateAdvice(score);

        res.json({
            score,
            advice,
            habits,
            month: new Date().toLocaleString('default', { month: 'long' })
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
