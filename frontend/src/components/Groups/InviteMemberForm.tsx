import React from 'react';
import { Form, Input, Button, message, Card, Divider, Tooltip, Alert, Spin } from 'antd';
import { addMember } from '../../services/groupService';
import { useAuth } from '../../hooks/useAuth';
import { UserPlus, Copy, CheckCircle, Users, Search, Info } from 'lucide-react';

interface InviteMemberFormProps {
    groupId: string;
    onSuccess: () => void;
}

const InviteMemberForm: React.FC<InviteMemberFormProps> = ({ groupId, onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = React.useState(false);
    const [submitted, setSubmitted] = React.useState(false);
    const [copiedId, setCopiedId] = React.useState<string | null>(null);
    const { user } = useAuth();

    const onFinish = async (values: Record<string, unknown>) => {
        setLoading(true);
        try {
            const raw = values.uniqueId;
            const memberId = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
            
            if (!memberId) {
                message.error('Please enter a valid Unique ID');
                setLoading(false);
                return;
            }

            await addMember(groupId, memberId);
            message.success(`Commander ${memberId} successfully recruited!`);
            form.resetFields();
            setSubmitted(true);
            
            // Reset success state after 3 seconds
            setTimeout(() => setSubmitted(false), 3000);
            
            onSuccess();
        } catch (error: unknown) {
            console.error('Failed to add member:', error);
            // attempt to extract message
            const errorMsg = (error instanceof Error && (error as { response?: { data?: { message?: string } } })?.response?.data?.message) || 'Failed to recruit member. Please check the Unique ID.';
            message.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(text);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <Card className="bg-bg-secondary border border-bg-tertiary rounded-xl shadow-lg">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-4 mb-3">
                        <div className="p-3 bg-gradient-to-br from-accent-primary/20 to-accent-primary/10 rounded-lg">
                            <UserPlus size={24} className="text-accent-primary" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-text-primary m-0">Recruit Commander</h2>
                            <p className="text-text-secondary text-sm m-0 mt-1">Add a member to your squad</p>
                        </div>
                    </div>
                </div>

                <Divider className="bg-bg-tertiary my-6" />

                {/* Info Alert */}
                <div className="mb-8">
                    <Alert
                        message="How to find a Unique ID?"
                        description="Visit any member's profile page to find their Unique ID. It's a unique identifier assigned to each user. Share your own ID with others so they can invite you!"
                        type="info"
                        icon={<Info size={16} />}
                        showIcon
                        className="bg-accent-primary/5 border-accent-primary/30 text-text-primary rounded-lg"
                    />
                </div>

                {/* Form Section */}
                <Spin spinning={loading}>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                        className="space-y-6"
                    >
                        <Form.Item
                            name="uniqueId"
                            label={
                                <span className="font-semibold text-text-primary flex items-center gap-2">
                                    <Search size={16} className="text-accent-primary" />
                                    Commander's Unique ID
                                </span>
                            }
                            rules={[
                                { required: true, message: 'Enter the commander\'s Unique ID' },
                                { 
                                    pattern: /^[A-Za-z0-9_-]+$/, 
                                    message: 'Unique ID can only contain letters, numbers, underscores, and hyphens' 
                                },
                                { 
                                    min: 3, 
                                    message: 'Unique ID must be at least 3 characters long' 
                                }
                            ]}
                            tooltip="The unique identifier for the member you want to invite"
                        >
                            <Input
                                placeholder="e.g., commander_elite, user-2024"
                                size="large"
                                className="bg-bg-primary border-bg-tertiary hover:border-accent-primary/50 focus:border-accent-primary rounded-lg"
                                prefix={<Users size={16} className="text-text-secondary mr-1" />}
                            />
                        </Form.Item>

                        <Form.Item className="mb-0">
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                size="large"
                                className="w-full bg-accent-primary hover:bg-sky-400 border-none rounded-lg h-12 font-bold text-white shadow-lg shadow-accent-primary/20 transition-all"
                            >
                                {loading ? 'Recruiting...' : 'Send Recruitment'}
                            </Button>
                        </Form.Item>
                    </Form>
                </Spin>

                {submitted && (
                    <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3 mt-6 animate-in fade-in slide-in-from-bottom-2">
                        <CheckCircle size={20} className="text-green-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-green-400 m-0">Member Recruited!</p>
                            <p className="text-green-400/70 text-sm m-0 mt-1">The commander will appear in your squad once they accept the invitation.</p>
                        </div>
                    </div>
                )}

                {/* Divider */}
                <Divider className="bg-bg-tertiary my-8" />

                {/* Your ID Section */}
                <div className="bg-bg-primary/50 rounded-lg p-6 border border-bg-tertiary/50">
                    <div className="mb-4">
                        <p className="text-text-secondary text-sm font-semibold m-0 flex items-center gap-2">
                            <Users size={14} className="text-accent-primary" />
                            Share Your Unique ID
                        </p>
                        <p className="text-text-tertiary text-xs m-0 mt-2">Others can use this to invite you to their squads</p>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4">
                        <div className="flex-1 bg-bg-secondary rounded-lg px-4 py-3 border border-bg-tertiary">
                            <code className="text-accent-primary font-mono text-sm tracking-wide">
                                {user?.uniqueId || 'Loading...'}
                            </code>
                        </div>
                        <Tooltip title={copiedId === user?.uniqueId ? 'Copied!' : 'Copy to clipboard'}>
                            <Button
                                type="text"
                                icon={copiedId === user?.uniqueId ? <CheckCircle size={18} className="text-green-400" /> : <Copy size={18} />}
                                onClick={() => user?.uniqueId && copyToClipboard(user.uniqueId)}
                                disabled={!user?.uniqueId}
                                className="text-text-secondary hover:text-accent-primary transition-colors"
                            />
                        </Tooltip>
                    </div>
                </div>

                {/* Help Text */}
                <div className="mt-8 p-4 bg-accent-primary/5 rounded-lg border border-accent-primary/20">
                    <p className="text-text-secondary text-xs leading-relaxed m-0">
                        <span className="font-semibold text-accent-primary">💡 Tips:</span>
                    </p>
                    <ul className="text-text-secondary text-xs mt-2 space-y-1 pl-4">
                        <li>• Only invite members you trust to your squad</li>
                        <li>• Squad leaders have full control and can remove members anytime</li>
                        <li>• Invitations must be accepted before members join your squad</li>
                        <li>• Each member must have a unique ID in the system</li>
                    </ul>
                </div>
            </Card>
        </div>
    );
};

export default InviteMemberForm;
