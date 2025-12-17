import React, { useState, useEffect } from 'react';
import { Layout, Card, Form, Input, Button, Switch, Typography, message, Divider, Tooltip } from 'antd';
import { User, Copy, Save, Shield, Globe } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '../../services/authService';

const { Content } = Layout;
const { Title, Text } = Typography;

const Profile: React.FC = () => {
    const { user, setUser, loading } = useAuth();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login');
            } else {
                form.setFieldsValue({
                    username: user.username,
                    email: user.email,
                    bio: user.bio,
                    publicProfile: user.publicProfile
                });
            }
        }
    }, [user, loading, navigate, form]);

    const handleUpdate = async (values: Record<string, unknown>) => {
        setIsUpdating(true);
        try {
            const updatedUser = await updateProfile(values);
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            message.success('Profile updated successfully');
        } catch {
            message.error('Failed to update profile');
        } finally {
            setIsUpdating(false);
        }
    };

    const copyUniqueId = () => {
        if (user?.uniqueId) {
            navigator.clipboard.writeText(user.uniqueId);
            message.success('Unique ID copied to clipboard');
        }
    };

    return (
        <Layout className="min-h-screen bg-bg-primary">

            <Content className="p-8">
                <div className="max-w-3xl mx-auto">
                    <div className="mb-8">
                        <Title level={2} className="!text-text-primary !mb-1">Commander Profile</Title>
                        <Text className="text-text-secondary">Manage your identity and privacy settings.</Text>
                    </div>

                    <Card className="bg-bg-secondary border-bg-tertiary mb-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-bg-tertiary flex items-center justify-center text-accent-primary">
                                    <User size={32} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-text-primary m-0">{user?.username}</h3>
                                    <p className="text-text-secondary m-0">{user?.email}</p>
                                </div>
                            </div>
                            <div className="bg-bg-primary px-4 py-2 rounded-lg border border-bg-tertiary flex items-center gap-3">
                                <div>
                                    <p className="text-xs text-text-secondary uppercase font-bold tracking-wider mb-0">Unique ID</p>
                                    <p className="text-accent-primary font-mono font-bold m-0">{user?.uniqueId || 'Generating...'}</p>
                                </div>
                                <Tooltip title="Copy Unique ID">
                                    <Button
                                        type="text"
                                        icon={<Copy size={16} />}
                                        onClick={copyUniqueId}
                                        className="text-text-secondary hover:text-white"
                                    />
                                </Tooltip>
                            </div>
                        </div>

                        <Divider className="border-bg-tertiary" />

                        <Form
                            form={form}
                            layout="vertical"
                            onFinish={handleUpdate}
                            className="mt-6"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Form.Item
                                    name="username"
                                    label="Username"
                                    rules={[{ required: true, message: 'Username is required' }]}
                                >
                                    <Input prefix={<User size={16} className="text-text-secondary" />} />
                                </Form.Item>
                                <Form.Item
                                    name="email"
                                    label="Email"
                                    rules={[{ required: true, type: 'email', message: 'Valid email is required' }]}
                                >
                                    <Input disabled className="bg-bg-primary text-text-secondary" />
                                </Form.Item>
                            </div>

                            <Form.Item
                                name="bio"
                                label="Bio"
                            >
                                <Input.TextArea
                                    rows={4}
                                    placeholder="Tell us about your mission..."
                                    maxLength={200}
                                    showCount
                                />
                            </Form.Item>

                            <div className="bg-bg-primary p-4 rounded-lg border border-bg-tertiary mb-6 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {form.getFieldValue('publicProfile') ? (
                                        <Globe size={20} className="text-accent-secondary" />
                                    ) : (
                                        <Shield size={20} className="text-accent-primary" />
                                    )}
                                    <div>
                                        <p className="text-text-primary font-medium m-0">Public Profile</p>
                                        <p className="text-text-secondary text-sm m-0">
                                            Allow other commanders to find you via Unique ID
                                        </p>
                                    </div>
                                </div>
                                <Form.Item name="publicProfile" valuePropName="checked" noStyle>
                                    <Switch />
                                </Form.Item>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={isUpdating}
                                    icon={<Save size={16} />}
                                    size="large"
                                    className="bg-accent-primary"
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </Form>
                    </Card>
                </div>
            </Content>
        </Layout>
    );
};

export default Profile;
