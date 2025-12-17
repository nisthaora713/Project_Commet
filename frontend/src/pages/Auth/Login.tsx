import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { User, Lock, Zap } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';

const Login: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const onFinish = async (values: Record<string, unknown>) => {
        setLoading(true);
        try {
            const data = await login(values);
            setUser(data);
            message.success('Welcome back, Earthling!');
            navigate('/dashboard');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            message.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-space-deep relative overflow-hidden">
            {/* Alien Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <motion.div
                    animate={{ y: [0, -20, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute top-1/4 left-1/4 w-32 h-32 bg-green-500 rounded-full blur-[100px] opacity-20"
                />
                <motion.div
                    animate={{ y: [0, 20, 0], opacity: [0.3, 0.8, 0.3] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-purple-600 rounded-full blur-[120px] opacity-20"
                />
            </div>

            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="z-10 bg-space-dark/80 backdrop-blur-md p-8 rounded-2xl border border-space-cyan/30 shadow-[0_0_50px_rgba(84,172,191,0.2)] w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <Zap className="w-12 h-12 text-green-400 mx-auto mb-2" />
                    <h2 className="text-3xl font-bold text-white">Identify Yourself</h2>
                    <p className="text-space-light/70">Enter your credentials to access the mothership.</p>
                </div>

                <Form
                    name="login"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="email"
                        rules={[{ required: true, message: 'Please input your email!' }]}
                    >
                        <Input
                            prefix={<User className="text-space-cyan" size={18} />}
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

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            className="w-full bg-gradient-to-r from-green-500 to-space-cyan border-none hover:opacity-90 font-bold h-12 rounded-xl"
                        >
                            Beam Me Up
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-center mt-4">
                    <span className="text-gray-400">New to the galaxy? </span>
                    <Link to="/signup" className="text-green-400 hover:text-green-300 font-semibold">Join the Fleet</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
