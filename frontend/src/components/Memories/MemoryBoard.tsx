import React, { useState, useEffect } from 'react';
import { Card, Input, Button, List, Avatar, message, Popconfirm } from 'antd';
import { MessageSquare, Trash2, Send } from 'lucide-react';
import { getGroupMemories, createMemory, deleteMemory } from '../../services/memoryService';
import type { Memory } from '../../types/api';
import { useAuth } from '../../hooks/useAuth';

interface MemoryBoardProps {
    groupId: string;
}

const MemoryBoard: React.FC<MemoryBoardProps> = ({ groupId }) => {
    const [memories, setMemories] = useState<Memory[]>([]);
    const [newMemory, setNewMemory] = useState('');
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();

    const fetchMemories = React.useCallback(async () => {
        try {
            const data = await getGroupMemories(groupId);
            setMemories(data);
        } catch (error) {
            console.error('Failed to fetch memories', error);
        }
    }, [groupId]);

    useEffect(() => {
        fetchMemories();
    }, [fetchMemories]);

    const handleCreate = async () => {
        if (!newMemory.trim()) return;

        setLoading(true);
        try {
            await createMemory({
                groupId,
                content: newMemory,
                type: 'memory',
            });
            message.success('Memory saved!');
            setNewMemory('');
            fetchMemories();
        } catch (error) {
            console.error('Failed to save memory', error);
            message.error('Failed to save memory');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteMemory(id);
            message.success('Memory deleted');
            fetchMemories();
        } catch (error) {
            console.error('Failed to delete memory', error);
            message.error('Failed to delete memory');
        }
    };

    return (
        <Card
            className="bg-space-dark border-space-blue"
            title={
                <div className="flex items-center gap-2 text-white">
                    <MessageSquare className="text-space-cyan" size={20} />
                    <span>Squadron Memories</span>
                </div>
            }
        >
            <div className="mb-4 flex gap-2">
                <Input.TextArea
                    value={newMemory}
                    onChange={(e) => setNewMemory(e.target.value)}
                    placeholder="Share a memory or note with your squadron..."
                    rows={3}
                    className="bg-space-deep border-space-blue text-white placeholder:text-gray-500"
                />
                <Button
                    type="primary"
                    icon={<Send size={16} />}
                    onClick={handleCreate}
                    loading={loading}
                    className="bg-space-cyan h-auto"
                >
                    Send
                </Button>
            </div>

            <List
                dataSource={memories}
                renderItem={(memory) => (
                    <List.Item
                        className="border-b border-space-blue/30"
                        actions={
                            memory.user._id === user?._id
                                ? [
                                    <Popconfirm
                                        title="Delete this memory?"
                                        onConfirm={() => memory._id && handleDelete(memory._id)}
                                        okText="Yes"
                                        cancelText="No"
                                    >
                                        <Button
                                            type="text"
                                            icon={<Trash2 size={16} />}
                                            className="text-red-400 hover:text-red-300"
                                        />
                                    </Popconfirm>,
                                ]
                                : []
                        }
                    >
                        <List.Item.Meta
                            avatar={
                                <Avatar className="bg-space-cyan">
                                    {memory.user?.username ? memory.user.username[0].toUpperCase() : '?'}
                                </Avatar>
                            }
                            title={<span className="text-white">{memory.user.username}</span>}
                            description={
                                <div>
                                    <p className="text-gray-300 mb-1">{memory.content}</p>
                                    <span className="text-xs text-gray-500">
                                        {new Date(memory.createdAt).toLocaleString()}
                                    </span>
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
        </Card>
    );
};

export default MemoryBoard;
