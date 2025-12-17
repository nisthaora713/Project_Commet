import React, { useState, useEffect } from 'react';
import { Layout, Button, Modal, Typography, Empty } from 'antd';
import { Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import HabitList from '../../components/Habits/HabitList';
import HabitForm from '../../components/Habits/HabitForm';
import { getHabits } from '../../services/habitService';

const { Content } = Layout;
const { Title, Text } = Typography;

const HabitManager: React.FC = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [habits, setHabits] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login');
            } else {
                fetchHabits();
            }
        }
    }, [user, loading, navigate]);

    const fetchHabits = async () => {
        try {
            const data = await getHabits();
            setHabits(data);
        } catch (error) {
            console.error('Failed to fetch habits', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Content className="p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <Title level={2} className="!text-text-primary !mb-1">Habits</Title>
                            <Text className="text-text-secondary">Manage and track your daily habits.</Text>
                        </div>
                        <Button
                            type="primary"
                            icon={<Plus size={20} />}
                            size="large"
                            className="bg-accent-primary hover:bg-sky-400 border-none rounded-lg px-6 h-12 font-medium shadow-lg shadow-sky-900/20"
                            onClick={() => setIsModalOpen(true)}
                        >
                            New Habit
                        </Button>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-20 text-text-secondary">Loading habits...</div>
                    ) : habits.length > 0 ? (
                        <HabitList habits={habits} onRefresh={fetchHabits} />
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 bg-bg-secondary rounded-xl border border-bg-tertiary">
                            <Empty
                                description={<span className="text-text-secondary">No active habits found.</span>}
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                            />
                            <Button
                                type="primary"
                                className="mt-4 bg-accent-primary"
                                onClick={() => setIsModalOpen(true)}
                            >
                                Create First Habit
                            </Button>
                        </div>
                    )}
                </div>
            </Content>

            <Modal
                title={null}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                className="habit-form-modal"
                width={900}
                centered
            >
                <HabitForm onSuccess={() => {
                    setIsModalOpen(false);
                    fetchHabits();
                }} />
            </Modal>
        </>
    );
};

export default HabitManager;
