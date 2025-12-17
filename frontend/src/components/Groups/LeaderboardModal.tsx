import React from 'react';
import { Modal, List, Avatar, Progress } from 'antd';

interface LeaderboardModalProps {
    visible: boolean;
    onClose: () => void;
    members: { _id: string; username: string; avatar: string }[];
    memberPoints: { userId: string; points: number }[];
}

const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ visible, onClose, members, memberPoints }) => {
    const merged = (memberPoints || []).map((m: { userId: string; points: number }) => {
        const user = members?.find((x: { _id: string; username: string; avatar: string }) => x._id === m.userId || x._id === m.userId.toString()) || { username: 'Unknown', avatar: '' };
        return { ...m, user };
    }).sort((a: { userId: string; points: number; user: { username: string; avatar: string } }, b: { userId: string; points: number; user: { username: string; avatar: string } }) => (b.points || 0) - (a.points || 0));

    return (
        <Modal title="Leaderboard" open={visible} onCancel={onClose} footer={null} width={720}>
            <List
                dataSource={merged}
                renderItem={(entry: { userId: string; points: number; user: { username: string; avatar: string } }, idx: number) => (
                    <List.Item>
                        <List.Item.Meta
                            avatar={<Avatar src={entry.user.avatar}>{entry.user.username?.[0]}</Avatar>}
                            title={<div className="flex items-center gap-3"><span className="font-bold">#{idx + 1}</span><span className="font-medium">{entry.user.username}</span></div>}
                            description={<div className="w-full"><Progress percent={Math.min(100, (entry.points || 0))} showInfo={false} /><div className="text-xs text-gray-400 mt-1">{entry.points || 0} points</div></div>}
                        />
                    </List.Item>
                )}
            />
        </Modal>
    );
};

export default LeaderboardModal;
