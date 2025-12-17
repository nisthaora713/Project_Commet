import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import type { Habit } from '../../types/api';

interface HabitChartProps {
    data: Habit[];
}

const HabitChart: React.FC<HabitChartProps> = ({ data }) => {
    // Transform data for chart - simplified for demo
    const chartData = data.map((habit) => ({
        name: (habit.title || '').substring(0, 12),
        consistency: (habit.streak || 0) * 10,
        completed: habit.completedDates?.length || 0,
    }));

    if (chartData.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-text-secondary">
                No habit data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                />
                <YAxis 
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                    width={40}
                />
                <Tooltip
                    contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        borderColor: '#334155', 
                        color: '#f8fafc',
                        borderRadius: '8px',
                        border: '1px solid #334155'
                    }}
                    itemStyle={{ color: '#f8fafc' }}
                    labelStyle={{ color: '#94a3b8' }}
                />
                <Legend 
                    wrapperStyle={{ paddingTop: '20px' }}
                    iconType="line"
                />
                <Line
                    type="monotone"
                    dataKey="consistency"
                    stroke="#0ea5e9"
                    strokeWidth={2}
                    dot={{ fill: '#0ea5e9', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Streak Points"
                />
                <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Completed"
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default HabitChart;
