import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { User, Lock, Mail, Rocket } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';

const Signup: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const onFinish = async (values: Record<string, unknown>) => {
        setLoading(true);
        try {
            const data = await register(values);
            setUser(data);
            message.success('Welcome to the fleet, Cadet!');
            navigate('/dashboard');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            message.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-space-deep relative overflow-hidden">
            {/* Alien Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 6, repeat: Infinity }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-space-cyan rounded-full blur-[150px] opacity-10"
                />
            </div>

            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="z-10 bg-space-dark/80 backdrop-blur-md p-8 rounded-2xl border border-green-500/30 shadow-[0_0_50px_rgba(34,197,94,0.1)] w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <Rocket className="w-12 h-12 text-space-cyan mx-auto mb-2" />
                    <h2 className="text-3xl font-bold text-white">Join the Fleet</h2>
                    <p className="text-space-light/70">Begin your habit building mission today.</p>
                </div>

                <Form
                    name="signup"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: 'Please input your username!' }]}
                    >
                        <Input
                            prefix={<User className="text-space-cyan" size={18} />}
                            placeholder="Codename"
                        />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        rules={[{ required: true, message: 'Please input your email!' }]}
                    >
                        <Input
                            prefix={<Mail className="text-space-cyan" size={18} />}
                            placeholder="Cosmic Email"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: 'Please input your password!' }]}
                    >
                        <Input.Password
                            prefix={<Lock className="text-space-cyan" size={18} />}
                            placeholder="Secret Code"
                        />
                    </Form.Item>

                    <Form.Item
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: 'Please confirm your password!' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('password') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Passwords do not match!'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<Lock className="text-space-cyan" size={18} />}
                            placeholder="Confirm Secret Code"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            className="w-full bg-gradient-to-r from-space-cyan to-green-500 border-none hover:opacity-90 font-bold h-12 rounded-xl"
                        >
                            Initiate Launch
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-center mt-4">
                    <span className="text-gray-400">Already have clearance? </span>
                    <Link to="/login" className="text-space-cyan hover:text-space-light font-semibold">Login</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Signup;
