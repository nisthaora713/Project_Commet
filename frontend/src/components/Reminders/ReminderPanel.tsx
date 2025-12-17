import React, { useState, useEffect } from 'react';
import { Card, List, Badge, Button, Modal, Form, Input, DatePicker, Select, message } from 'antd';
import { Bell, Plus, Check } from 'lucide-react';
import { getUserReminders, createReminder, markReminderRead } from '../../services/reminderService';
import { getHabits } from '../../services/habitService';
import type { Reminder, Habit } from '../../types/api';
import dayjs from 'dayjs';

const ReminderPanel: React.FC = () => {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [habits, setHabits] = useState<Habit[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        fetchReminders();
        fetchHabits();
    }, []);

    const fetchReminders = async () => {
        try {
            const data = await getUserReminders();
            setReminders(data);
        } catch (error) {
            console.error('Failed to fetch reminders', error);
        }
    };

    const fetchHabits = async () => {
        try {
            const data = await getHabits();
            setHabits(data);
        } catch (error) {
            console.error('Failed to fetch habits', error);
        }
    };

    const handleCreate = async (values: Record<string, unknown>) => {
        try {
            const habitId = values.habit as string;
            const messageText = values.message as string;
            const scheduled = values.scheduledTime as dayjs.Dayjs;
            await createReminder({
                habitId,
                message: messageText,
                scheduledTime: scheduled.toISOString(),
            });
            message.success('Reminder set!');
            setIsModalOpen(false);
            form.resetFields();
            fetchReminders();
        } catch (error) {
            console.error('Failed to create reminder', error);
            message.error('Failed to create reminder');
        }
    };

    const handleMarkRead = async (id: string) => {
        try {
            await markReminderRead(id);
            fetchReminders();
        } catch (error) {
            console.error('Failed to mark reminder', error);
            message.error('Failed to mark reminder');
        }
    };

    return (
        <>
            <Card
                className="bg-space-dark border-space-blue"
                title={
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white">
                            <Bell className="text-green-400" size={20} />
                            <span>Mission Alerts</span>
                        </div>
                        <Button
                            type="primary"
                            icon={<Plus size={16} />}
                            size="small"
                            onClick={() => setIsModalOpen(true)}
                            className="bg-green-600 border-none"
                        >
                            New Alert
                        </Button>
                    </div>
                }
            >
                <List
                    dataSource={reminders}
                    renderItem={(reminder) => (
                        <List.Item
                            className="border-b border-space-blue/30"
                            actions={[
                                !reminder.isRead && (
                                    <Button
                                        type="text"
                                        icon={<Check size={16} />}
                                        onClick={() => reminder._id && handleMarkRead(reminder._id)}
                                        className="text-green-400 hover:text-green-300"
                                    >
                                        Mark Done
                                    </Button>
                                ),
                            ]}
                        >
                            <List.Item.Meta
                                avatar={
                                    <Badge dot={!reminder.isRead} color="green">
                                        <Bell className="text-space-cyan" size={24} />
                                    </Badge>
                                }
                                title={<span className="text-white">{reminder.habit?.title}</span>}
                                description={
                                    <div>
                                        <p className="text-gray-300 mb-1">{reminder.message}</p>
                                        <span className="text-xs text-gray-500">
                                            {dayjs(reminder.scheduledTime).format('MMM D, YYYY h:mm A')}
                                        </span>
                                        {reminder.createdBy && (
                                            <span className="text-xs text-space-cyan ml-2">
                                                from {reminder.createdBy.username}
                                            </span>
                                        )}
                                    </div>
                                }
                            />
                        </List.Item>
                    )}
                />
            </Card>

            <Modal
                title="Set Mission Alert"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="habit" label="Habit" rules={[{ required: true }]}>
                        <Select placeholder="Select a habit">
                            {habits.map((habit) => (
                                <Select.Option key={habit._id} value={habit._id}>
                                    {habit.title}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="message" label="Message" rules={[{ required: true }]}>
                        <Input.TextArea placeholder="Don't forget to..." />
                    </Form.Item>

                    <Form.Item name="scheduledTime" label="When" rules={[{ required: true }]}>
                        <DatePicker showTime className="w-full" />
                    </Form.Item>

                    <Form.Item className="mb-0 text-right">
                        <Button type="primary" htmlType="submit" className="bg-space-cyan">
                            Set Alert
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
};

export default ReminderPanel;
