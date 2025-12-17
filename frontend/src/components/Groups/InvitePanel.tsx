import React, { useEffect, useState } from 'react';
import type { Invite } from '../../types/api';
import { Modal, List, Button, Avatar, message } from 'antd';
import { getMyInvites, respondToInvite } from '../../services/groupService';

interface InvitePanelProps {
    visible: boolean;
    onClose: () => void;
}

const InvitePanel: React.FC<InvitePanelProps> = ({ visible, onClose }) => {
    const [invites, setInvites] = useState<Invite[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchInvites = async () => {
        setLoading(true);
        try {
            const data = await getMyInvites();
            setInvites(data || []);
        } catch {
            message.error('Failed to load invites');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (visible) fetchInvites();
    }, [visible]);

    const handleRespond = async (id: string, status: 'accepted' | 'rejected') => {
        try {
            await respondToInvite(id, status);
            message.success(`Invitation ${status}`);
            fetchInvites();
        } catch (e: unknown) {
            if (e instanceof Error && (e as { response?: { data?: { message?: string } } }).response?.data?.message) {
                const errorMessage = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
                message.error(errorMessage || 'Action failed');
            } else {
                message.error('Action failed');
            }
        }
    };

    return (
        <Modal title="Invitations" open={visible} onCancel={onClose} footer={null} width={640}>
            <List
                loading={loading}
                dataSource={invites}
                renderItem={(inv: Invite) => (
                    <List.Item
                        actions={[
                            <Button key="accept" type="primary" onClick={() => inv._id && handleRespond(inv._id, 'accepted')}>Accept</Button>,
                            <Button key="reject" danger onClick={() => inv._id && handleRespond(inv._id, 'rejected')}>Reject</Button>
                        ]}
                    >
                        <List.Item.Meta
                            avatar={<Avatar>{inv.sender?.username?.[0] || 'U'}</Avatar>}
                            title={inv.group?.name}
                            description={<span>From: {inv.sender?.username || 'Unknown'}</span>}
                        />
                    </List.Item>
                )}
            />
        </Modal>
    );
};

export default InvitePanel;
