import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { Habit } from '../../types/api';

interface PriorityChartProps {
    data: Habit[];
}

const COLORS = {
    LOW: '#10b981',    // Green
    MEDIUM: '#f59e0b', // Amber
    HIGH: '#ef4444'    // Red
};

const PriorityChart: React.FC<PriorityChartProps> = ({ data }) => {
    // Count habits by priority
    const priorityCounts = data.reduce((acc: Record<string, number>, habit: Habit) => {
        const priority = (habit.priority as string) || 'MEDIUM';
        acc[priority] = (acc[priority] || 0) + 1;
        return acc;
    }, {});

    const chartData = Object.entries(priorityCounts).map(([priority, count]) => ({
        name: priority,
        value: count,
        color: COLORS[priority as keyof typeof COLORS]
    }));

    if (chartData.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-text-secondary">
                No priority data available
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="45%"
                        labelLine={false}
                        label={({ name, value, percent }) => `${name}: ${value} (${((percent || 0) * 100).toFixed(0)}%)`}
                        outerRadius={80}
                        innerRadius={40}
                        fill="#8884d8"
                        dataKey="value"
                        paddingAngle={2}
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#f8fafc'
                        }}
                        formatter={(value: number, name: string, props: any) => [
                            `${value} habits`,
                            props.payload.name
                        ]}
                        labelFormatter={(label) => `Priority: ${label}`}
                    />
                    <Legend
                        wrapperStyle={{ color: '#94a3b8', paddingTop: '20px' }}
                        iconType="circle"
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value, entry) => {
                            const count = (entry.payload as any)?.value || 0;
                            return `${value}: ${count} habit${count !== 1 ? 's' : ''}`;
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PriorityChart;
