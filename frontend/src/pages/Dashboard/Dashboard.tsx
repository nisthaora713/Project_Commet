import React, { useEffect, useState } from 'react';
import { Layout, Typography, Card, Spin, Select, Button } from 'antd';
import { Target, Zap, Quote as QuoteIcon, Sparkles, Plus, Users, CheckCircle, Lightbulb } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getHabits } from '../../services/habitService';
import type { Habit } from '../../types/api';
import HabitChart from '../../components/Visualizations/HabitChart';
import PriorityChart from '../../components/Visualizations/PriorityChart';
import CompletionChart from '../../components/Visualizations/CompletionChart';
import { getDailyQuote } from '../../services/quoteService';

const { Content } = Layout;
const { Title } = Typography;
const { Option } = Select;

const Dashboard: React.FC = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [quote, setQuote] = useState({ text: '', author: '' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getHabits();
                setHabits(data);
                const dailyQuote = getDailyQuote();
                setQuote(dailyQuote);
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setIsLoadingData(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    if (loading || isLoadingData) {
        return (
            <div className="flex justify-center items-center h-screen bg-bg-primary">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <Layout className="min-h-screen bg-bg-primary">
            <Content className="p-6 md:p-12 max-w-7xl mx-auto w-full">
                {/* Header Section */}
                <div className="mb-10">
                    <Title level={2} className="!text-white m-0 text-3xl font-bold">
                        Dashboard
                    </Title>
                    <p className="text-text-secondary mt-2 text-base">
                        Welcome back, <span className="text-accent-primary font-semibold">{user?.username}</span>. Here's your daily overview.
                    </p>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    <Card className="bg-bg-secondary border-bg-tertiary hover:border-accent-primary/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-text-secondary text-sm font-medium m-0">Active Habits</p>
                                <p className="text-3xl font-bold text-white mt-2 m-0">{habits.length}</p>
                            </div>
                            <div className="p-3 bg-accent-primary/10 rounded-lg">
                                <Target className="text-accent-primary" size={24} />
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-bg-secondary border-bg-tertiary hover:border-accent-secondary/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-text-secondary text-sm font-medium m-0">Best Streak</p>
                                <p className="text-3xl font-bold text-white mt-2 m-0">
                                    {habits.length > 0 ? Math.max(...habits.map((h: Habit) => h.streak || 0)) : 0}
                                </p>
                            </div>
                            <div className="p-3 bg-accent-secondary/10 rounded-lg">
                                <Zap className="text-accent-secondary" size={24} />
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-bg-secondary border-bg-tertiary hover:border-accent-primary/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-text-secondary text-sm font-medium m-0">Total Completed</p>
                                <p className="text-3xl font-bold text-green-400 mt-2 m-0">
                                    {habits.reduce((sum: number, h: Habit) => sum + (h.completedDates?.length || 0), 0)}
                                </p>
                            </div>
                            <div className="p-3 bg-green-500/10 rounded-lg">
                                <CheckCircle className="text-green-400" size={24} />
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-bg-secondary border-bg-tertiary hover:border-accent-primary/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-text-secondary text-sm font-medium m-0">Completion Rate</p>
                                <p className="text-3xl font-bold text-blue-400 mt-2 m-0">
                                    {habits.length > 0 ? Math.round((habits.reduce((sum: number, h: Habit) => sum + (h.completedDates?.length || 0), 0) / (habits.length * 7)) * 100) : 0}%
                                </p>
                            </div>
                            <div className="p-3 bg-blue-500/10 rounded-lg">
                                <Sparkles className="text-blue-400" size={24} />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                    {/* Activity Chart */}
                    <Card className="lg:col-span-2 bg-bg-secondary border-bg-tertiary">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-bg-tertiary">
                            <div>
                                <Title level={4} className="!text-white m-0">Activity Trajectory</Title>
                                <p className="text-text-secondary text-xs mt-1 m-0">Your habit consistency over time</p>
                            </div>
                            <Select defaultValue="week" className="w-36">
                                <Option value="week">This Week</Option>
                                <Option value="month">This Month</Option>
                            </Select>
                        </div>
                        <div className="h-[320px] w-full">
                            <HabitChart data={habits} />
                        </div>
                    </Card>

                    {/* Daily Quote */}
                    <Card className="bg-gradient-to-br from-bg-secondary via-bg-secondary to-accent-primary/10 border-accent-primary/30 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <QuoteIcon size={120} className="text-white" />
                        </div>
                        <div className="relative z-10">
                            <Title level={5} className="!text-accent-primary mb-4 flex items-center gap-2">
                                <Sparkles size={18} /> Daily Motivation
                            </Title>
                            <blockquote className="space-y-4">
                                <p className="text-base text-white italic leading-relaxed">"{quote.text}"</p>
                                <footer className="text-text-secondary font-medium text-sm">— {quote.author}</footer>
                            </blockquote>
                        </div>
                    </Card>
                </div>

                {/* Bottom Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <Card className="bg-bg-secondary border-bg-tertiary">
                        <div className="mb-6 pb-4 border-b border-bg-tertiary">
                            <Title level={4} className="!text-white m-0">Priority Distribution</Title>
                            <p className="text-text-secondary text-xs mt-1 m-0">Breakdown of habit priorities</p>
                        </div>
                        <div className="h-[280px] w-full flex items-center justify-center">
                            <PriorityChart data={habits} />
                        </div>
                    </Card>

                    <Card className="bg-bg-secondary border-bg-tertiary">
                        <div className="mb-6 pb-4 border-b border-bg-tertiary">
                            <Title level={4} className="!text-white m-0">Completion Status</Title>
                            <p className="text-text-secondary text-xs mt-1 m-0">Today vs In Progress</p>
                        </div>
                        <div className="h-[280px] w-full">
                            <CompletionChart data={habits} />
                        </div>
                    </Card>
                </div>

                {/* Recent Activity & Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-bg-secondary border-bg-tertiary">
                        <Title level={4} className="!text-white mb-6">Recent Activity</Title>
                        <div className="space-y-4 max-h-[300px] overflow-y-auto">
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {habits.slice(0, 5).map((habit: any) => (
                                <div key={habit._id} className="flex items-start gap-3 pb-4 border-b border-bg-tertiary last:border-0 last:pb-0 hover:bg-bg-primary/30 p-2 rounded transition-colors">
                                    <div className={`w-3 h-3 mt-1.5 rounded-full flex-shrink-0 ${habit.streak > 0 ? 'bg-accent-primary' : 'bg-text-tertiary'}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-text-primary text-sm m-0 font-medium">
                                            <span className={habit.streak > 0 ? 'text-accent-primary' : 'text-text-secondary'}>
                                                {habit.streak > 0 ? 'Maintained' : 'Pending'}
                                            </span>
                                            {' '}
                                            <span className="text-white font-bold truncate">{habit.title}</span>
                                        </p>
                                        <p className="text-text-tertiary text-xs m-0 mt-1">
                                            {habit.frequency} • {habit.streak} day streak
                                        </p>
                                    </div>
                                </div>
                            ))}
                            {habits.length === 0 && (
                                <p className="text-text-tertiary text-sm text-center py-8">No recent activity.</p>
                            )}
                        </div>
                    </Card>

                    <Card className="bg-bg-secondary border-bg-tertiary">
                        <Title level={4} className="!text-white mb-6">Quick Actions</Title>
                        <div className="space-y-3">
                            <Button
                                type="primary"
                                className="w-full bg-accent-primary hover:bg-sky-400 border-none text-white font-semibold h-12 rounded-lg flex items-center justify-center gap-2"
                                onClick={() => navigate('/habits')}
                            >
                                <Plus size={20} />
                                New Habit
                            </Button>
                            <Button
                                className="w-full bg-accent-secondary hover:bg-yellow-500 border-none text-white font-semibold h-12 rounded-lg flex items-center justify-center gap-2"
                                onClick={() => navigate('/groups')}
                            >
                                <Users size={20} />
                                Create Squadron
                            </Button>
                            <Button
                                className="w-full bg-bg-primary border border-accent-primary/30 hover:border-accent-primary text-accent-primary font-semibold h-12 rounded-lg flex items-center justify-center gap-2"
                                onClick={() => navigate('/advice')}
                            >
                                <Lightbulb size={20} />
                                Get Advice
                            </Button>
                        </div>
                    </Card>
                </div>
            </Content>
        </Layout>
    );
};

export default Dashboard;
