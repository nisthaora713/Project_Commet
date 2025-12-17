import React, { useState } from 'react';
import { Button, Modal, Tag, Tooltip } from 'antd';
import { Timer, Edit, Trash2, Trophy } from 'lucide-react';
import { deleteHabit } from '../../services/habitService';
import HabitForm from './HabitForm';
import Hourglass from '../Timer/Hourglass';

interface Habit {
    _id: string;
    title: string;
    description: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    targetDuration?: number;
    completedDates?: string[];
    streak?: number;
}

interface HabitListProps {
    habits: Habit[];
    onRefresh: () => void;
}

const HabitList: React.FC<HabitListProps> = ({ habits, onRefresh }) => {
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [sessionHabit, setSessionHabit] = useState<Habit | null>(null);
    const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);

    const handleDelete = async (id: string) => {
        try {
            await deleteHabit(id);
            onRefresh();
        } catch (error) {
            console.error('Failed to delete habit', error);
        }
    };

    const handleEdit = (habit: Habit) => {
        setEditingHabit(habit);
        setIsEditModalOpen(true);
    };

    const handleStartSession = (habit: Habit) => {
        setSessionHabit(habit);
        setIsSessionModalOpen(true);
    };

    const getFrequencyColor = (frequency: string) => {
        switch (frequency.toLowerCase()) {
            case 'daily':
                return 'green';
            case 'weekly':
                return 'blue';
            case 'monthly':
                return 'purple';
            default:
                return 'default';
        }
    };

    if (habits.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No missions initiated yet.</p>
                <p className="text-space-cyan">Start by creating your first protocol above!</p>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {habits.map((habit) => (
                    <div
                        key={habit._id}
                        className="group relative bg-[#1e293b]/60 backdrop-blur-md rounded-2xl border border-white/5 p-6 hover:border-accent-primary/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(14,165,233,0.15)] overflow-hidden"
                    >
                        {/* Hover Gradient Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-accent-primary transition-colors">
                                            {habit.title}
                                        </h3>
                                        <Tag
                                            color={getFrequencyColor(habit.frequency)}
                                            className="m-0 border-none bg-opacity-20 font-bold uppercase text-[10px]"
                                        >
                                            {habit.frequency}
                                        </Tag>
                                    </div>
                                    <p className="text-gray-400 text-sm line-clamp-2 min-h-[40px]">
                                        {habit.description || "No mission description provided."}
                                    </p>
                                </div>
                            </div>


                            <div className="mt-auto space-y-4">
                                {/* Stats Row */}
                                <div className="flex items-center gap-4 text-xs font-mono text-gray-500 bg-bg-primary/30 p-2 rounded-lg border border-white/5">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent-secondary animate-pulse"></div>
                                        <span>TARGET: {habit.targetDuration}M</span>
                                    </div>
                                    <div className="w-px h-3 bg-gray-700"></div>
                                    <div className="flex items-center gap-1.5">
                                        <Trophy size={10} className="text-yellow-500" />
                                        <span>STREAK: {habit.streak || 0}</span>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div>
                                    <div className="flex justify-between text-[10px] text-gray-400 mb-1 uppercase tracking-wider">
                                        <span>Consistency Protocol</span>
                                        <span>{(habit.streak || 0) * 10}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-bg-primary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary rounded-full transition-all duration-1000 ease-out"
                                            style={{ width: `${Math.min((habit.streak || 0) * 10, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="pt-4 border-t border-white/5 flex gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                    <Tooltip title="Initialize Session">
                                        <Button
                                            type="primary"
                                            icon={<Timer size={18} />}
                                            onClick={() => handleStartSession(habit)}
                                            block
                                            className="bg-accent-primary hover:bg-accent-primary/90 border-none h-10 font-bold shadow-lg shadow-accent-primary/20"
                                        >
                                            START MISION
                                        </Button>
                                    </Tooltip>

                                    <Tooltip title="Edit Protocol">
                                        <Button
                                            type="text"
                                            icon={<Edit size={18} />}
                                            onClick={() => handleEdit(habit)}
                                            className="text-gray-400 hover:text-white hover:bg-white/10"
                                        />
                                    </Tooltip>

                                    <Tooltip title="Terminate">
                                        <Button
                                            type="text"
                                            danger
                                            icon={<Trash2 size={18} />}
                                            onClick={() => handleDelete(habit._id)}
                                            className="hover:bg-red-500/10"
                                        />
                                    </Tooltip>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div >

            {/* Edit Modal */}
            < Modal
                title="Update Protocol"
                open={isEditModalOpen}
                onCancel={() => {
                    setIsEditModalOpen(false);
                    setEditingHabit(null);
                }}
                footer={null}
                width={1000}
            >
                {editingHabit && (
                    <HabitForm
                        habit={editingHabit}
                        onSuccess={() => {
                            setIsEditModalOpen(false);
                            setEditingHabit(null);
                            onRefresh();
                        }}
                    />
                )}
            </Modal >

            {/* Session Timer Modal */}
            < Modal
                title={
                    < div className="flex items-center gap-3" >
                        <Timer className="text-space-cyan" size={24} />
                        <span>Session: {sessionHabit?.title}</span>
                    </div >
                }
                open={isSessionModalOpen}
                onCancel={() => {
                    setIsSessionModalOpen(false);
                    setSessionHabit(null);
                }}
                footer={null}
                width={600}
                className="alien-modal session-modal"
                style={{ top: 20 }}
                styles={{

                    header: {
                        background: '#1e293b',
                        borderBottom: '1px solid #334155',
                        padding: '20px 24px'
                    },
                    body: {
                        padding: '40px'
                    }
                }}
            >
                {sessionHabit && (
                    <div className="py-4 flex flex-col items-center">
                        <div className="mb-8 text-center bg-bg-secondary p-6 rounded-2xl border border-bg-tertiary w-full max-w-sm">
                            <h3 className="text-xl font-bold text-white mb-2">{sessionHabit.title}</h3>
                            <p className="text-gray-400 text-sm mb-4">{sessionHabit.description}</p>
                            <div className="inline-flex items-center gap-2 bg-bg-tertiary px-3 py-1 rounded-full border border-bg-primary">
                                <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
                                <span className="text-xs font-mono text-accent-primary uppercase tracking-wider">
                                    Target: {sessionHabit.targetDuration} MIN
                                </span>
                            </div>
                        </div>
                        <Hourglass duration={sessionHabit.targetDuration || 25} />

                        <div className="mt-10 w-full flex justify-center">
                            <Button
                                type="primary"
                                size="large"
                                onClick={() => {
                                    setIsSessionModalOpen(false);
                                    setSessionHabit(null);
                                    onRefresh();
                                }}
                                className="bg-green-600 hover:bg-green-500 border-none px-12 h-14 text-lg font-bold rounded-full shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] transition-all"
                            >
                                MISSION SCUBBED / COMPLETE
                            </Button>
                        </div>
                    </div>
                )}
            </Modal >
        </>
    );
};

export default HabitList;
