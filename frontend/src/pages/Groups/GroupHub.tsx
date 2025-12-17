import React, { useEffect, useState } from 'react';
import { Layout, Button, Modal, Typography, Tooltip } from 'antd';
import { Users, Plus, UserPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getGroups } from '../../services/groupService';
import type { Group } from '../../types/api';
import GroupForm from '../../components/Groups/GroupForm';
import InviteMemberForm from '../../components/Groups/InviteMemberForm';

const { Content } = Layout;
const { Title, Text } = Typography;

const GroupHub: React.FC = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [groups, setGroups] = useState<Group[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login');
            } else {
                fetchGroups();
            }
        }
    }, [user, loading, navigate]);

    const fetchGroups = async () => {
        try {
            const data: Group[] = await getGroups();
            // Deduplicate groups based on _id
            const uniqueGroups = Array.from(new Map(data.map((g: Group) => [g._id, g])).values());
            setGroups(uniqueGroups);
        } catch {
            console.error('Failed to fetch groups');
        }
    };

    const openInviteModal = (groupId: string) => {
        setSelectedGroupId(groupId);
        setIsInviteModalOpen(true);
    };

    return (
        <>
            <Content className="p-8">
                <div className="max-w-6xl mx-auto w-full">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <Title level={2} className="!text-white !mb-1">Groups</Title>
                            <Text className="text-gray-400">Collaborate with others on shared goals.</Text>
                        </div>
                        <Button
                            type="primary"
                            icon={<Plus size={20} />}
                            size="large"
                            className="bg-accent-primary hover:bg-accent-secondary border-none rounded-lg font-medium"
                            onClick={() => setIsCreateModalOpen(true)}
                        >
                            Create Group
                        </Button>
                    </div>

                    {groups.length === 0 ? (
                        <div className="text-center py-20 bg-bg-secondary rounded-xl border border-bg-tertiary">
                            <Users size={48} className="text-gray-500 mx-auto mb-4" />
                            <Title level={4} className="!text-white mb-2">No Groups Yet</Title>
                            <Text className="text-gray-400 block mb-6">Create a group to start collaborating.</Text>
                            <Button
                                type="primary"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="bg-accent-primary"
                            >
                                Create Your First Group
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {groups.map((group) => (
                                <div
                                    key={group._id}
                                    className="group relative bg-[#1e293b]/60 backdrop-blur-md rounded-2xl border border-white/5 p-6 hover:border-accent-primary/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(14,165,233,0.15)] cursor-pointer overflow-hidden flex flex-col"
                                    onClick={() => navigate(`/groups/${group._id}`)}
                                >
                                    {/* Hover Gradient Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                                    <div className="relative z-10 flex flex-col h-full">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-bg-tertiary/50 p-3 rounded-xl text-accent-primary border border-white/5 group-hover:bg-accent-primary group-hover:text-white transition-colors duration-300 shadow-inner">
                                                    <Users size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-white m-0 group-hover:text-accent-primary transition-colors">{group.name}</h3>
                                                    <span className="text-gray-500 text-xs font-mono uppercase tracking-wider">{group.members.length} Members</span>
                                                </div>
                                            </div>
                                            <Tooltip title="Invite Member">
                                                <Button
                                                    type="text"
                                                    shape="circle"
                                                    icon={<UserPlus size={18} />}
                                                    className="text-gray-400 hover:text-white hover:bg-white/10"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (group._id) openInviteModal(group._id);
                                                    }}
                                                />
                                            </Tooltip>
                                        </div>

                                        <p className="text-gray-400 text-sm mb-6 h-10 line-clamp-2 leading-relaxed">
                                            {group.description || 'No description provided.'}
                                        </p>

                                        <div className="mt-auto pt-4 border-t border-white/5">
                                            <div className="flex items-center justify-between text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
                                                <span className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                                    Active Protocol
                                                </span>
                                                <ArrowRight size={16} className="text-accent-primary transform group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Content>

            {/* Create Group Wizard Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-accent-primary/20 flex items-center justify-center border border-accent-primary/50 text-accent-primary">
                            <Plus size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white m-0">Establish New Squadron</h3>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-mono">Command Configuration</p>
                        </div>
                    </div>
                }
                open={isCreateModalOpen}
                onCancel={() => setIsCreateModalOpen(false)}
                footer={null}
                className="group-form-modal"
                width={800}
                centered
                bodyStyle={{ padding: 0, backgroundColor: 'transparent' }}
                destroyOnClose
            >
                <GroupForm onSuccess={() => {
                    setIsCreateModalOpen(false);
                    fetchGroups();
                }} />
            </Modal>

            {/* Invite Member Modal */}
            <Modal
                title={null}
                open={isInviteModalOpen}
                onCancel={() => setIsInviteModalOpen(false)}
                footer={null}
                className="invite-member-modal"
                width={700}
                centered
            >
                {selectedGroupId && (
                    <InviteMemberForm
                        groupId={selectedGroupId}
                        onSuccess={() => {
                            setIsInviteModalOpen(false);
                            fetchGroups();
                        }}
                    />
                )}
            </Modal>
        </>
    );
};

export default GroupHub;
