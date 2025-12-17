import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Habit } from '../../types/api';

interface CompletionChartProps {
    data: Habit[];
}

const CompletionChart: React.FC<CompletionChartProps> = ({ data }) => {
    // Calculate completion statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = data.reduce((acc: { completed: number; inProgress: number }, habit: Habit) => {
        const lastCompleted = habit.completedDates && habit.completedDates.length > 0
            ? new Date(habit.completedDates[habit.completedDates.length - 1])
            : null;

        if (lastCompleted) {
            lastCompleted.setHours(0, 0, 0, 0);
            if (lastCompleted.getTime() === today.getTime()) {
                acc.completed += 1;
            } else {
                acc.inProgress += 1;
            }
        } else {
            acc.inProgress += 1;
        }

        return acc;
    }, { completed: 0, inProgress: 0 });

    const chartData = [
        {
            name: 'Status',
            Completed: stats.completed,
            'In Progress': stats.inProgress
        }
    ];

    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-text-secondary">
                No completion data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    style={{ fontSize: '14px' }}
                />
                <YAxis
                    stroke="#94a3b8"
                    style={{ fontSize: '14px' }}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#f8fafc'
                    }}
                    cursor={{ fill: 'rgba(51, 65, 85, 0.2)' }}
                />
                <Legend
                    wrapperStyle={{ color: '#94a3b8' }}
                />
                <Bar dataKey="Completed" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="In Progress" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default CompletionChart;
