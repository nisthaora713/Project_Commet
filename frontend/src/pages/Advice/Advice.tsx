import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Spin, Empty, Button } from 'antd';
import { Lightbulb, TrendingUp, Award, Target } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

import type { Habit } from '../../types/api';

interface AdviceData {
    score: number;
    advice: string;
    habits: Habit[];
}

const Advice: React.FC = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [adviceData, setAdviceData] = useState<AdviceData | null>(null);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                navigate('/login');
            } else {
                fetchAdvice();
            }
        }
    }, [user, authLoading, navigate]);

    const fetchAdvice = async () => {
        try {
            setError(null);
            const response = await api.get('/advice');
            setAdviceData(response.data);
        } catch (error) {
            console.error('Failed to fetch advice', error);
            setError('Failed to load advice. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-400';
        if (score >= 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    const getScoreLabel = (score: number) => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Needs Improvement';
    };

    return (
        <Layout className="min-h-screen bg-space-deep">

            <Content className="p-8">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <Title level={2} className="!text-white !mb-2">
                            <Lightbulb className="inline mr-3" size={32} />
                            Monthly Insights
                        </Title>
                        <Text className="text-space-cyan text-lg">
                            Personalized advice based on your habit building journey
                        </Text>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <Spin size="large" />
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <Text className="text-red-400 text-lg mb-4">{error}</Text>
                            <Button onClick={fetchAdvice} type="primary" className="bg-accent-primary">
                                Retry
                            </Button>
                        </div>
                    ) : adviceData ? (
                        <div className="space-y-6">
                            {/* Consistency Score Card */}
                            <Card className="bg-space-dark border-space-blue">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Text className="text-gray-400">Your Consistency Score</Text>
                                        <div className="flex items-baseline gap-3 mt-2">
                                            <span className={`text-5xl font-bold ${getScoreColor(adviceData.score)}`}>
                                                {adviceData.score}
                                            </span>
                                            <span className="text-2xl text-gray-500">/ 100</span>
                                        </div>
                                        <Text className={`text-lg ${getScoreColor(adviceData.score)}`}>
                                            {getScoreLabel(adviceData.score)}
                                        </Text>
                                    </div>
                                    <div className="bg-space-blue p-4 rounded-full">
                                        <TrendingUp size={48} className="text-space-cyan" />
                                    </div>
                                </div>
                            </Card>

                            {/* Advice Card */}
                            <Card
                                className="bg-gradient-to-br from-space-dark to-space-blue border-space-cyan"
                                title={
                                    <div className="flex items-center gap-2">
                                        <Award className="text-yellow-400" size={24} />
                                        <span className="text-white">Personalized Advice</span>
                                    </div>
                                }
                            >
                                <Paragraph className="text-lg text-space-light leading-relaxed">
                                    {adviceData.advice}
                                </Paragraph>
                            </Card>

                            {/* Habits Summary */}
                            <Card
                                className="bg-space-dark border-space-blue"
                                title={
                                    <div className="flex items-center gap-2">
                                        <Target className="text-space-cyan" size={24} />
                                        <span className="text-white">Your Tracked Habits</span>
                                    </div>
                                }
                            >
                                <div className="space-y-3">
                                    {adviceData.habits.map((habit: Habit) => (
                                        <div
                                            key={habit._id}
                                            className="flex justify-between items-center p-4 bg-space-deep rounded-lg border border-space-blue hover:border-space-cyan transition-colors"
                                        >
                                            <div>
                                                <Text className="text-white font-semibold text-lg">{habit.title}</Text>
                                                <br />
                                                <Text className="text-gray-400">{habit.description}</Text>
                                            </div>
                                            <div className="text-right">
                                                <Text className="text-space-cyan">{habit.frequency}</Text>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    ) : (
                        <Empty
                            description="No habits tracked yet. Start building habits to receive personalized advice!"
                            className="py-20"
                        />
                    )}
                </div>
            </Content>
        </Layout>
    );
};

export default Advice;
