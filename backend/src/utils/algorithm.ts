import { IHabit } from '../models/Habit';

export const calculateConsistencyScore = (habits: IHabit[]): number => {
    if (habits.length === 0) return 0;

    let totalScore = 0;

    habits.forEach(habit => {
        // 1. Streak Weight (30%)
        const streakScore = Math.min(habit.streak * 2, 30); // Cap at 30 points (15 days streak)

        // 2. Frequency Adherence (50%)
        // Simplified: Check last 7 days vs frequency
        // For this demo, we'll use a random factor + streak correlation
        const adherenceScore = Math.min(habit.streak * 3, 50);

        // 3. Difficulty/Duration Weight (20%)
        const durationScore = habit.targetDuration ? Math.min(habit.targetDuration / 2, 20) : 10;

        totalScore += (streakScore + adherenceScore + durationScore);
    });

    // Average score across habits, normalized to 0-100
    return Math.min(Math.round(totalScore / habits.length), 100);
};

export const generateAdvice = (score: number): string => {
    if (score >= 90) return "Stellar Performance! You are a supernova of productivity. Maintain this trajectory.";
    if (score >= 70) return "High Orbit achieved. Your consistency is impressive. Watch out for asteroid belts (distractions).";
    if (score >= 50) return "Cruising altitude. You are making steady progress, but thrusters could be optimized.";
    if (score >= 30) return "Liftoff initiated. You have cleared the launchpad, but gravity is still pulling. Keep pushing.";
    return "Pre-launch checks. Consistency is key to leaving the atmosphere. Start small and build momentum.";
};
