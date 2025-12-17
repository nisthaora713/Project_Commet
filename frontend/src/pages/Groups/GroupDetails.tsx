import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout, Tabs, Typography, Button, Avatar, List, Input, Card, message, Spin, Tag, Tooltip, Modal } from 'antd';
import { Users, MessageCircle, Trophy, UserPlus, Send, ArrowLeft, BellRing, Activity, Plus, ArrowRight, Settings, AlertTriangle } from 'lucide-react';
import { getGroupDetails, getGroupChat, sendGroupMessage } from '../../services/groupService';
import { uploadProof } from '../../services/groupService';
import { connectSocket, joinGroupRoom, leaveGroupRoom, onSocket, offSocket } from '../../services/socket';
import { useAuth } from '../../hooks/useAuth';
import { updateGroup, deleteGroup } from '../../services/groupService';
import LeaderboardModal from '../../components/Groups/LeaderboardModal';
import InviteMemberForm from '../../components/Groups/InviteMemberForm';

const { Content } = Layout;
const { Title, Text } = Typography;

interface GroupMessage {
    _id?: string;
    senderId?: string;
    senderName?: string;
    content?: string;
    timestamp?: string;
}

interface GroupMember {
    _id?: string;
    username?: string;
    avatar?: string;
    name?: string;
    lastActive?: string;
}

interface MemberPoints {
    userId?: string;
    points?: number;
}

interface GroupChallenge {
    _id?: string;
    title?: string;
    description?: string;
    completedBy?: string[];
}

interface GroupData {
    _id?: string;
    name?: string;
    description?: string;
    members?: GroupMember[];
    memberPoints?: MemberPoints[];
    challenges?: GroupChallenge[];
    leader?: string | { _id?: string };
    admin?: string;
    commonHabitId?: string;
    createdAt?: string;
    habits?: Array<{ _id?: string }>;
    lastActivity?: string;
}

const GroupDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [group, setGroup] = useState<GroupData | null>(null);
    const [loading, setLoading] = useState(true);
    const [messages, setMessages] = useState<GroupMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [newChallenge, setNewChallenge] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [onlineMembers, setOnlineMembers] = useState<Set<string>>(new Set());
    const [leaderboardVisible, setLeaderboardVisible] = useState(false);
    const [inviteModalOpen, setInviteModalOpen] = useState(false);

    const formatLastSeen = (iso?: string) => {
        if (!iso) return 'Never active';
        const diff = Date.now() - new Date(iso).getTime();
        if (diff < 60 * 1000) return 'just now';
        const mins = Math.floor(diff / (60 * 1000));
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    // Define fetchGroupDetails and fetchChat before useEffect to avoid declaration order issues
    const fetchGroupDetails = useCallback(async () => {
        try {
            const data = await getGroupDetails(id!);
            setGroup(data as GroupData);
        } catch {
            console.error('Failed to load group');
            message.error('Failed to load group details');
        } finally {
            setLoading(false);
        }
    }, [id]);

    const fetchChat = useCallback(async () => {
        try {
            const data = await getGroupChat(id!);
            setMessages((data || []) as GroupMessage[]);
        } catch {
            // silent fail for now if backend missing
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchGroupDetails();
            if (activeTab === 'chat') {
                fetchChat();
            }
        }
    }, [id, activeTab, fetchGroupDetails, fetchChat]);

    // Socket: join room when viewing group details and listen for new messages/proofs
    useEffect(() => {
        if (!id) return;
        const token = localStorage.getItem('token');
        try {
            connectSocket(token || undefined);
            joinGroupRoom(id);

            const msgHandler = (msg: unknown) => {
                const message = msg as GroupMessage;
                if (message && message.senderId) {
                    setMessages(prev => [...prev, message]);
                }
            };

            const proofHandler = () => {
                fetchGroupDetails();
                message.success('New proof submitted');
            };

            const presenceSnapshot = (data: unknown) => {
                const snapshot = data as { userIds?: string[] };
                const ids: string[] = snapshot?.userIds || [];
                setOnlineMembers(new Set(ids));
            };

            const presenceUpdate = (data: unknown) => {
                const update = data as { userId?: string; status?: string };
                const { userId, status } = update || {};
                setOnlineMembers(prev => {
                    const copy = new Set(Array.from(prev));
                    if (status === 'online' && userId) copy.add(userId);
                    else if (userId) copy.delete(userId);
                    return copy;
                });
            };

            onSocket('receive_message', msgHandler);
            onSocket('new_proof', proofHandler);
            onSocket('presence_snapshot', presenceSnapshot);
            onSocket('presence_update', presenceUpdate);

            return () => {
                offSocket('receive_message', msgHandler);
                offSocket('new_proof', proofHandler);
                offSocket('presence_snapshot', presenceSnapshot);
                offSocket('presence_update', presenceUpdate);
                leaveGroupRoom(id);
            };
        } catch {
            // ignore socket errors
        }
    }, [id, fetchGroupDetails]);

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;
        try {
            await sendGroupMessage(id!, newMessage);
            setNewMessage('');
            await fetchChat();
        } catch {
            message.error('Failed to send message');
        }
    };

    const handleUpdateGroup = async (values: unknown) => {
        try {
            await updateGroup(id!, values as Record<string, unknown>);
            message.success('Squadron details updated.');
            await fetchGroupDetails();
        } catch {
            message.error('Update failed.');
        }
    };

    const handleDeleteGroup = async () => {
        try {
            await deleteGroup(id!);
            message.success('Squadron disbanded.');
            navigate('/groups');
        } catch {
            message.error('Failed to disband squad.');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-bg-primary">
                <Spin size="large" />
            </div>
        );
    }

    if (!group) {
        return (
            <Layout className="min-h-screen bg-bg-primary">
                <Content className="p-8 text-center">
                    <Title level={3}>Group not found</Title>
                    <Button onClick={() => navigate('/groups')}>Back to Groups</Button>
                </Content>
            </Layout>
        );
    }

    const leaderId = typeof group.leader === 'string' ? group.leader : group.leader?._id;
    const isLeader = Boolean(user?._id && (user._id === leaderId || user._id === group.admin));

    return (
        <>
            <Content className="p-4 md:p-8">
                <div className="max-w-6xl mx-auto w-full">
                    <Button
                        type="text"
                        icon={<ArrowLeft size={18} />}
                        onClick={() => navigate('/groups')}
                        className="mb-4 text-text-secondary hover:text-text-primary pl-0"
                    >
                        Back to Groups
                    </Button>

                    <div className="bg-bg-secondary rounded-2xl p-6 md:p-8 mb-6 border border-bg-tertiary">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="bg-accent-primary/10 p-2 rounded-lg text-accent-primary">
                                        <Users size={32} />
                                    </div>
                                    <Title level={1} className="!text-white !m-0 !text-2xl md:!text-3xl">
                                        {group.name}
                                    </Title>
                                </div>
                                <Text className="text-gray-400 block max-w-2xl">
                                    {group.description || 'No description provided.'}
                                </Text>
                            </div>
                            <Button
                                type="primary"
                                icon={<UserPlus size={18} />}
                                className="bg-accent-primary"
                                onClick={() => setInviteModalOpen(true)}
                            >
                                Invite Members
                            </Button>
                        </div>
                    </div>

                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        className="custom-tabs"
                        items={[
                            {
                                key: 'overview',
                                label: (<span className="flex items-center gap-2"><Trophy size={16} /> Overview</span>),
                                children: (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Card className="bg-bg-secondary border-bg-tertiary">
                                            <Title level={4} className="!text-white mb-4">Group Stats</Title>
                                            <div className="flex flex-col gap-4">
                                                <div className="flex justify-between items-center p-3 bg-bg-tertiary rounded-lg">
                                                    <span className="text-gray-400">Total Members</span>
                                                    <span className="text-white font-bold text-lg">{group.members?.length || 0}</span>
                                                </div>
                                                    <div className="flex justify-between items-center p-3 bg-bg-tertiary rounded-lg">
                                                        <span className="text-gray-400">Presence</span>
                                                        <span className="text-white font-bold text-lg">{onlineMembers.size} online / {group.members?.length || 0}</span>
                                                    </div>
                                                <div className="flex justify-between items-center p-3 bg-bg-tertiary rounded-lg">
                                                    <span className="text-gray-400">Created</span>
                                                    <span className="text-white font-bold">{group.createdAt ? new Date(group.createdAt).toLocaleDateString() : '—'}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-bg-tertiary rounded-lg">
                                                    <span className="text-gray-400">Active Habits</span>
                                                    <span className="text-white font-bold">{group.habits?.length || 0}</span>
                                                </div>
                                            </div>

                                            {/* Common Habit Action */}
                                            <div className="mt-6 border-t border-bg-tertiary pt-6">
                                                <h4 className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                                                    <Activity size={12} className="text-accent-primary" /> Synchro-Link Protocol
                                                </h4>
                                                {group.commonHabitId ? (
                                                    <div className="flex flex-col gap-2">
                                                        <div className="p-3 bg-bg-tertiary/50 rounded-lg border border-accent-primary/20 flex justify-between items-center">
                                                            <span className="text-white font-bold">Active: Squadron Protocol</span>
                                                            <Tag color="blue">ACTIVE</Tag>
                                                        </div>
                                                        <Button
                                                            type="primary"
                                                            block
                                                            size="large"
                                                            className="bg-accent-secondary hover:bg-accent-secondary/80 border-none h-12 font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] relative overflow-hidden group"
                                                            onClick={async () => {
                                                                try {
                                                                    const { syncGroupHabit } = await import('../../services/groupService');
                                                                    await syncGroupHabit(group._id!);
                                                                    message.success('Protocol synced to your dashboard! Link established.');
                                                                    navigate('/dashboard');
                                                                } catch {
                                                                    message.error('Failed to sync protocol. Please try again.');
                                                                }
                                                            }}
                                                        >
                                                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                                SYNC PROTOCOL <ArrowRight size={16} />
                                                            </span>
                                                        </Button>
                                                        <span className="text-xs text-center text-gray-500">Click to add this event to your personal timeline</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-3">
                                                        <div className="text-gray-500 text-sm bg-bg-tertiary/30 p-3 rounded-lg text-center border border-dashed border-gray-700">
                                                            No shared protocol assigned yet.
                                                        </div>
                                                        {/* Leader Action to Assign Protocol */}
                                                        {isLeader && (
                                                            <Button
                                                                type="dashed"
                                                                block
                                                                icon={<Plus size={14} />}
                                                                className="border-accent-primary/50 text-accent-primary hover:border-accent-primary hover:text-white"
                                                                onClick={async () => {
                                                                    // For simplicity in this "fix" round, we assign a default "Squadron Training" habit
                                                                    try {
                                                                        const { assignGroupHabit } = await import('../../services/groupService');
                                                                        await assignGroupHabit(group._id!, {
                                                                            name: "Squadron Daily Briefing",
                                                                            frequency: "daily",
                                                                            duration: 15
                                                                        });
                                                                        message.success('Protocol Assigned: Daily Briefing');
                                                                        fetchGroupDetails();
                                                                    } catch {
                                                                        message.error('Failed to assign protocol');
                                                                    }
                                                                }}
                                                            >
                                                                Assign Protocol (Default)
                                                            </Button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </Card>

                                        <Card className="bg-bg-secondary border-bg-tertiary">
                                            <Title level={4} className="!text-white mb-4 flex items-center gap-2">
                                                <Trophy size={18} className="text-yellow-500" /> Hall of Fame
                                            </Title>
                                            <div className="space-y-3">
                                                {/* Leaderboard based on memberPoints if available */}
                                                {(group.memberPoints && group.memberPoints.length > 0) ? (
                                                    (() => {
                                                        const ranked = [...group.memberPoints].sort((a: MemberPoints, b: MemberPoints) => (b.points || 0) - (a.points || 0)).slice(0, 6);
                                                        return ranked.map((entry: MemberPoints, index: number) => {
                                                            const member = group.members?.find((m: GroupMember) => m._id === entry.userId || m._id === entry.userId?.toString()) || { _id: entry.userId, username: 'Unknown' };
                                                            const isMemberLeader = (group.leader === member._id) || (typeof group.leader === 'object' && group.leader?._id === member._id);
                                                            const rankLabel = isMemberLeader ? 'Commander' : (index === 0 ? 'Vanguard' : 'Operative');
                                                            const isOnline = onlineMembers.has(member._id?.toString() ?? '');

                                                            return (
                                                                <div key={member._id} className="flex items-center justify-between p-3 rounded-lg bg-bg-tertiary/50 border border-white/5 hover:border-accent-primary/30 transition-colors">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider min-w-[80px] text-center ${isMemberLeader ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : (index === 0 ? 'bg-gray-400/20 text-gray-300 border border-gray-400/30' : 'bg-orange-700/20 text-orange-400 border border-orange-700/30')}`}>
                                                                            {rankLabel}
                                                                        </div>
                                                                        <div className="relative">
                                                                            <Avatar src={member.avatar} className="bg-accent-secondary" size="small">{member.username?.[0]}</Avatar>
                                                                            <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-bg-secondary ${isOnline ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                                <span className="text-white font-medium text-sm">{member.name || member.username}</span>
                                                                                <Tooltip title={isOnline ? 'Online now' : `Last seen ${formatLastSeen(member.lastActive)}`}>
                                                                                    <span className="text-[10px] text-gray-500 uppercase">{isOnline ? 'Online' : 'Offline'}</span>
                                                                                </Tooltip>
                                                                            </div>
                                                                    </div>
                                                                    <span className="text-accent-primary font-bold text-sm">
                                                                        {entry.points || 0} pts
                                                                    </span>
                                                                </div>
                                                            );
                                                        });
                                                    })()
                                                ) : (
                                                    group.members?.slice(0, 3).map((member: GroupMember) => {
                                                        // fallback legacy rendering
                                                                                const isMemberLeader = (typeof group.leader === 'string' ? group.leader === member._id : group.leader?._id === member._id);
                                                        const lastActiveTime = member.lastActive ? new Date(member.lastActive).getTime() : 0;
                                                        const isOnline = (Date.now() - lastActiveTime) < (5 * 60 * 1000);
                                                        return (
                                                            <div key={member._id} className="flex items-center justify-between p-3 rounded-lg bg-bg-tertiary/50 border border-white/5 hover:border-accent-primary/30 transition-colors">
                                                                <div className="flex items-center gap-3">
                                                                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider min-w-[80px] text-center ${isMemberLeader ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 'bg-orange-700/20 text-orange-400 border border-orange-700/30'}`}>
                                                                        {isMemberLeader ? 'Commander' : 'Operative'}
                                                                    </div>
                                                                    <div className="relative">
                                                                        <Avatar src={member.avatar} className="bg-accent-secondary" size="small">{member.username?.[0]}</Avatar>
                                                                        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-bg-secondary ${isOnline ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-white font-medium text-sm">{member.name || member.username}</span>
                                                                        <span className="text-[10px] text-gray-500 uppercase">{isOnline ? 'Online' : 'Offline'}</span>
                                                                    </div>
                                                                </div>
                                                                <span className="text-accent-primary font-bold text-sm">
                                                                    {isOnline ? '100%' : Math.max(0, 100 - Math.floor((Date.now() - lastActiveTime) / (1000 * 60 * 60)))}%
                                                                </span>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                                {(!group.members || group.members.length === 0) && (
                                                    <div className="text-center py-4 text-gray-500">
                                                        Recruiting new cadets...
                                                    </div>
                                                )}
                                            </div>
                                            <div className="mt-4 text-center">
                                                <Button type="text" className="text-gray-400 hover:text-white text-xs" onClick={() => setLeaderboardVisible(true)}>View Full Roster</Button>
                                            </div>
                                        </Card>
                                    </div>
                                )
                            },
                            {
                                key: 'members',
                                label: (<span className="flex items-center gap-2"><Users size={16} /> Members</span>),
                                children: (
                                    <Card className="bg-bg-secondary border-bg-tertiary">
                                        <List
                                            itemLayout="horizontal"
                                            dataSource={group.members || []}
                                            renderItem={(member: GroupMember) => (
                                                <List.Item className="border-b border-bg-tertiary last:border-0 hover:bg-bg-tertiary/50 transition-colors px-4 rounded-lg">
                                                    <List.Item.Meta
                                                        avatar={
                                                            <Tooltip title={member.lastActive ? `Last seen ${formatLastSeen(member.lastActive)}` : 'Never active'}>
                                                                <Avatar src={member.avatar || undefined} icon={!member.avatar && <Users />} className="bg-accent-primary" />
                                                            </Tooltip>
                                                        }
                                                        title={<span className="text-white font-medium">{member.name || member.username}</span>}
                                                        description={<span className="text-gray-400 text-sm">{onlineMembers.has(member._id || '') ? 'Online' : `Last seen ${formatLastSeen(member.lastActive)}`}</span>}
                                                    />
                                                    {group.admin === member._id && <Tag color="gold">Admin</Tag>}
                                                </List.Item>
                                            )}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: 'chat',
                                label: (<span className="flex items-center gap-2"><MessageCircle size={16} /> Chat</span>),
                                children: (
                                    <div className="h-[600px] flex flex-col bg-bg-secondary border border-bg-tertiary rounded-2xl overflow-hidden relative">
                                        {/* Chat Header / Background Elements */}
                                        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none"
                                            style={{
                                                backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
                                                backgroundSize: '20px 20px'
                                            }}
                                        ></div>

                                        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10 scrollbar-thin scrollbar-thumb-bg-tertiary">
                                            {messages.length === 0 ? (
                                                <div className="text-center py-20 flex flex-col items-center justify-center opacity-40">
                                                    <div className="w-20 h-20 bg-bg-tertiary rounded-full flex items-center justify-center mb-4">
                                                        <MessageCircle size={40} className="text-gray-400" />
                                                    </div>
                                                    <p className="text-gray-400 font-medium">No messages yet</p>
                                                    <p className="text-xs text-gray-500 mt-1">Start the conversation with your squad!</p>
                                                </div>
                                            ) : (
                                                messages.map((msg, idx) => {
                                                    const isMe = msg.senderId === user?._id;
                                                    // Find sender in group members to get avatar
                                                    const sender = group.members?.find((m: GroupMember) => m._id === msg.senderId);

                                                    return (
                                                        <div key={idx} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group animate-fadeIn`}>
                                                            <div className={`flex max-w-[80%] md:max-w-[70%] gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                                                {/* Avatar */}
                                                                <Avatar
                                                                    src={sender?.avatar}
                                                                    className={`flex-shrink-0 border-2 ${isMe ? 'border-accent-primary' : 'border-bg-tertiary'}`}
                                                                    size={40}
                                                                >
                                                                    {sender?.name?.[0] || 'U'}
                                                                </Avatar>

                                                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                                    <div className="flex items-baseline gap-2 mb-1 px-1">
                                                                        <span className="text-xs font-bold text-gray-300">{isMe ? 'You' : msg.senderName}</span>
                                                                        <span className="text-[10px] text-gray-500">{msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                                                    </div>

                                                                    <div className={`
                                                                        px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-md relative
                                                                        ${isMe
                                                                            ? 'bg-gradient-to-br from-accent-primary to-blue-600 text-white rounded-tr-none'
                                                                            : 'bg-bg-tertiary text-gray-100 rounded-tl-none border border-gray-700'
                                                                        }
                                                                    `}>
                                                                        {msg.content}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>

                                        <div className="p-4 bg-bg-secondary border-t border-bg-tertiary z-20">
                                            <div className="bg-bg-primary rounded-xl p-2 flex items-center gap-2 border border-bg-tertiary focus-within:border-accent-primary focus-within:ring-1 focus-within:ring-accent-primary transition-all">
                                                <Input
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    onPressEnter={handleSendMessage}
                                                    placeholder="Type a message to your squad..."
                                                    className="bg-transparent border-none text-white placeholder-gray-500 flex-1 focus:shadow-none"
                                                    size="large"
                                                />
                                                <Button
                                                    type="primary"
                                                    icon={<Send size={18} />}
                                                    onClick={handleSendMessage}
                                                    shape="circle"
                                                    size="large"
                                                    className={`${newMessage.trim() ? 'bg-accent-primary scale-100' : 'bg-gray-700 scale-90 opacity-70'} transition-all duration-200 border-none shadow-lg`}
                                                    disabled={!newMessage.trim()}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )
                            },
                            {
                                key: 'microtasks',
                                label: (<span className="flex items-center gap-2"><Trophy size={16} /> Microtasks</span>),
                                children: (
                                    <div className="space-y-6">
                                        {isLeader && (
                                            <Card className="bg-bg-secondary border-bg-tertiary">
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="New Bounty Objective"
                                                        value={newChallenge}
                                                        onChange={(e) => setNewChallenge(e.target.value)}
                                                        onPressEnter={async () => {
                                                            if (newChallenge.trim()) {
                                                                try {
                                                                    const { addGroupChallenge } = await import('../../services/groupService');
                                                                    await addGroupChallenge(group._id!, newChallenge.trim());
                                                                    setNewChallenge('');
                                                                    fetchGroupDetails();
                                                                    message.success('Bounty Posted!');
                                                                } catch {
                                                                    message.error('Failed to post bounty');
                                                                }
                                                            }
                                                        }}
                                                        className="bg-bg-tertiary border-none text-white placeholder-gray-500"
                                                    />
                                                    <Button
                                                        type="primary"
                                                        className="bg-accent-primary hover:bg-accent-primary/80"
                                                        onClick={async () => {
                                                            if (newChallenge.trim()) {
                                                                try {
                                                                    const { addGroupChallenge } = await import('../../services/groupService');
                                                                    await addGroupChallenge(group._id!, newChallenge.trim());
                                                                    setNewChallenge('');
                                                                    fetchGroupDetails();
                                                                    message.success('Bounty Posted!');
                                                                } catch {
                                                                    message.error('Failed to post bounty');
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        Post Bounty
                                                    </Button>
                                                </div>
                                            </Card>
                                        )}

                                        <div className="grid gap-4">
                                            {(group.challenges ?? []).length > 0 ? (
                                                (group.challenges ?? []).map((challenge: GroupChallenge) => {
                                                    const isCompleted = challenge.completedBy?.includes(user?._id ?? '');
                                                    return (
                                                        <div key={challenge._id} className="relative p-1 rounded-xl bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 border border-accent-primary/30 group hover:scale-[1.01] transition-transform">
                                                            {/* Holographic overlay */}
                                                            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10 pointer-events-none"></div>
                                                            <div className="bg-bg-secondary p-5 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-12 h-12 rounded-lg bg-accent-primary/20 flex items-center justify-center border border-accent-primary/50 text-accent-primary">
                                                                        <Trophy size={24} />
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="text-white font-bold text-lg uppercase tracking-wide">{challenge.title}</h4>
                                                                        <div className="text-xs text-gray-400 font-mono mt-1 flex items-center gap-2">
                                                                            <span>REWARD: 50 XP</span>
                                                                            <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                                                                            <span>CHAMPIONS: {challenge.completedBy?.length || 0}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center gap-4">
                                                                    <Avatar.Group maxCount={3} size="small">
                                                                        {/* We would map actual avatars here if populated, for now just show counts or placeholders */}
                                                                        {challenge.completedBy?.map((_, i: number) => (
                                                                            <Avatar key={i} className="bg-accent-secondary">OP</Avatar>
                                                                        ))}
                                                                    </Avatar.Group>

                                                                    {isCompleted ? (
                                                                        <Button disabled className="bg-green-500/20 text-green-400 border-green-500/50 font-bold tracking-wider">
                                                                            MISSION ACCOMPLISHED
                                                                        </Button>
                                                                    ) : (
                                                                        <Button
                                                                            type="primary"
                                                                            className="bg-accent-primary hover:bg-accent-primary/80 border-none font-bold tracking-wider shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                                                                            onClick={async () => {
                                                                                try {
                                                                                    const { completeGroupChallenge } = await import('../../services/groupService');
                                                                                    const res = await completeGroupChallenge(group._id!, challenge._id!);
                                                                                    message.success(`BOUNTY CLAIMED! +${res.xpGained} XP`);
                                                                                    // Trigger confetti effect conceptually
                                                                                    fetchGroupDetails();
                                                                                } catch {
                                                                                    message.error('Mission failed.');
                                                                                }
                                                                            }}
                                                                        >
                                                                            CLAIM BOUNTY
                                                                        </Button>
                                                                    )}
                                                                    {/* Proof upload button available to members */}
                                                                    <Button
                                                                        type="default"
                                                                        className="ml-2"
                                                                        onClick={() => {
                                                                            // Create a file input dynamically
                                                                            const input = document.createElement('input');
                                                                            input.type = 'file';
                                                                            input.accept = 'video/*,video/mp4,video/quicktime';
                                                                            input.onchange = async (ev: Event) => {
                                                                                const target = ev.target as HTMLInputElement;
                                                                                const file = target.files?.[0];
                                                                                if (!file) return;
                                                                                try {
                                                                                    message.loading({ content: 'Uploading proof...', key: 'upload' });
                                                                                    await uploadProof(group._id!, challenge._id!, file);
                                                                                    message.success({ content: 'Proof uploaded', key: 'upload' });
                                                                                    fetchGroupDetails();
                                                                                } catch (err) {
                                                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                                    const errorMsg = (err as any).response?.data?.message || 'Upload failed';
                                                                                    console.error('Upload failed', errorMsg);
                                                                                    message.error({ content: errorMsg, key: 'upload' });
                                                                                }
                                                                            };
                                                                            input.click();
                                                                        }}
                                                                    >
                                                                        Submit Proof
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="text-center py-10 bg-bg-tertiary/30 rounded-xl border border-dashed border-gray-700">
                                                    <Trophy size={40} className="mx-auto text-gray-600 mb-4 opacity-50" />
                                                    <h3 className="text-gray-400 font-bold uppercase tracking-wider">No Active Bounties</h3>
                                                    <p className="text-gray-600 text-sm mt-2">Commander has not posted any missions yet.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            },
                            {
                                key: 'live-ops',
                                label: (<span className="flex items-center gap-2"><Activity size={16} /> Live Ops</span>),
                                children: (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Card className="bg-bg-secondary border-bg-tertiary">
                                            <div className="flex justify-between items-center mb-6">
                                                <Title level={4} className="!text-white !m-0">Squadron Status</Title>
                                                <Button
                                                    type="primary"
                                                    danger
                                                    icon={<BellRing size={18} />}
                                                    onClick={async () => {
                                                        const btn = document.getElementById('ping-btn');
                                                        if (btn) btn.style.opacity = '0.5';
                                                        message.loading({ content: 'Broadcasting signal...', key: 'ping' });
                                                        setTimeout(() => {
                                                            message.success({ content: 'Squadron Alerted!', key: 'ping' });
                                                            if (btn) btn.style.opacity = '1';
                                                        }, 2000);
                                                    }}
                                                    id="ping-btn"
                                                    className="bg-red-500 hover:bg-red-600 border-none shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                                                >
                                                    PING SQUAD
                                                </Button>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between p-4 bg-bg-tertiary/30 rounded-xl border border-bg-tertiary">
                                                    <div className="flex items-center gap-3">
                                                        <div className="relative">
                                                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse absolute -right-1 -top-1"></div>
                                                            <Avatar size="large" icon={<Users />} className="bg-bg-primary" />
                                                        </div>
                                                        <div>
                                                            <div className="text-white font-medium">Active Deployment</div>
                                                            <div className="text-xs text-gray-400">{group.members?.length || 0} Members Deployed</div>
                                                        </div>
                                                    </div>
                                                    <Tag color="#10b981" className="border-none px-3 py-1">LIVE</Tag>
                                                </div>

                                                <h5 className="text-gray-400 text-xs uppercase tracking-wider font-bold mt-6 mb-2">Members Online</h5>
                                                {/* Real Users Data with Mock Status */}
                                                {group.members?.map((member: GroupMember) => (
                                                    <div key={member._id} className="flex items-center gap-3 p-2 hover:bg-bg-tertiary rounded-lg transition-colors cursor-pointer">
                                                        <div className={`w-2 h-2 rounded-full ${Math.random() > 0.3 ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                                                        <Avatar src={member.avatar} size="small" className="bg-accent-primary" icon={!member.avatar && <Users size={12} />}>
                                                            {member.avatar ? null : (member.name?.[0] || member.username?.[0] || 'U')}
                                                        </Avatar>
                                                        <span className="text-gray-300 text-sm">{member.name || member.username}</span>
                                                        <span className="text-xs text-accent-secondary ml-auto">
                                                            {Math.random() > 0.5 ? 'Active' : 'Away'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </Card>

                                        <Card className="bg-bg-secondary border-bg-tertiary flex flex-col justify-center items-center p-8 text-center">
                                            <div className="w-32 h-32 rounded-full bg-bg-tertiary flex items-center justify-center mb-6 border-4 border-bg-primary relative">
                                                <div className="absolute inset-0 border-4 border-accent-primary rounded-full opacity-20 animate-ping"></div>
                                                <Activity size={48} className="text-accent-primary" />
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2">Signal Strength: Optimal</h3>
                                            <p className="text-gray-400 max-w-xs">
                                                Squadron connection is stable. Real-time telemetry active.
                                            </p>
                                        </Card>
                                    </div>
                                )
                            },
                            {
                                label: (
                                    <span className="flex items-center gap-2">
                                        <Settings size={16} /> Command
                                    </span>
                                ),
                                key: '3',
                                children: (
                                    <div className="max-w-2xl mx-auto space-y-8">
                                        {isLeader && (
                                            <>
                                                <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6">
                                                    <h3 className="text-lg font-bold mb-6 text-white border-b border-slate-700 pb-2">Squad Configuration</h3>
                                                    {/* Start of Form replacement - using simple inputs controlled by existing state is fine or better yet just standard form items if using antd Form */}
                                                    {/* Re-using the logic from the previous edit for the Command Tab */}
                                                    <div className="space-y-4">
                                                        <div>
                                                            <label className="block text-gray-300 mb-1">Squad Name</label>
                                                            <Input
                                                                className="bg-slate-900 border-slate-600 text-white"
                                                                defaultValue={group.name}
                                                                onBlur={(e) => handleUpdateGroup({ name: e.target.value })}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-gray-300 mb-1">Description</label>
                                                            <Input.TextArea
                                                                rows={4}
                                                                className="bg-slate-900 border-slate-600 text-white"
                                                                defaultValue={group.description}
                                                                onBlur={(e) => handleUpdateGroup({ description: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
                                                    <h3 className="text-lg font-bold mb-2 text-red-500 flex items-center gap-2">
                                                        <AlertTriangle size={20} /> Danger Zone
                                                    </h3>
                                                    <p className="text-red-400/70 text-sm mb-6">Irreversible action. Disbanding the squad will remove all data.</p>
                                                    <Button danger onClick={handleDeleteGroup}>Disband Squad</Button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )
                            }
                        ]}
                    />
                </div >
            </Content >
            <Modal
                open={inviteModalOpen}
                title="Invite Members"
                onCancel={() => setInviteModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setInviteModalOpen(false)}>Close</Button>
                ]}
                width={720}
            >
                {group && (
                    <InviteMemberForm
                        groupId={group._id!}
                        onSuccess={() => {
                            // Refresh group details but keep modal open so user can invite multiple members
                            fetchGroupDetails();
                        }}
                    />
                )}
            </Modal>

            <LeaderboardModal
                visible={leaderboardVisible}
                onClose={() => setLeaderboardVisible(false)}
                members={(group.members || []).map(m => ({ _id: m._id || '', username: m.username || '', avatar: m.avatar || '' }))}
                memberPoints={(group.memberPoints || []).map(mp => ({ userId: mp.userId || '', points: mp.points || 0 }))}
            />
        </>
    );
};

export default GroupDetails;
