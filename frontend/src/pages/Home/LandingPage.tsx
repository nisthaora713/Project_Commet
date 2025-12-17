import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from 'antd';
import { 
    Rocket, Target, Users, Zap, Shield, Globe, BarChart3, Brain, 
    MessageSquare, Trophy, Lightbulb, Clock, CheckCircle2, Sparkles, 
    ArrowRight, Flame, Star
} from 'lucide-react';

const LandingPage: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end'],
    });

    const starsOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const featuresY = useTransform(scrollYProgress, [0.1, 0.4], [100, 0]);

    const features = [
        {
            icon: <Target className="text-accent-primary" size={32} />,
            title: "Precision Tracking",
            description: "Monitor your habits with granular accuracy. Visualize progress through advanced analytics and detailed performance metrics.",
            gradient: "from-blue-600/20 to-blue-400/10"
        },
        {
            icon: <Users className="text-accent-secondary" size={32} />,
            title: "Social Accountability",
            description: "Create habit groups, invite friends, and build communities. Achieve goals together with shared accountability.",
            gradient: "from-cyan-600/20 to-cyan-400/10"
        },
        {
            icon: <Brain className="text-purple-400" size={32} />,
            title: "Intelligent Insights",
            description: "Receive AI-powered advice and recommendations based on your habits, patterns, and personal development goals.",
            gradient: "from-purple-600/20 to-purple-400/10"
        }
    ];

    const coreFeatures = [
        {
            icon: <BarChart3 size={24} />,
            title: "Advanced Analytics",
            description: "Real-time visualizations, completion rates, priority breakdowns, and trend analysis",
            color: "from-blue-500 to-blue-400"
        },
        {
            icon: <MessageSquare size={24} />,
            title: "Memory Board",
            description: "Document your journey with memories and reflections tied to your habit milestones",
            color: "from-pink-500 to-rose-400"
        },
        {
            icon: <Clock size={24} />,
            title: "Smart Reminders",
            description: "Customizable notifications and time-based reminders to keep you on track",
            color: "from-amber-500 to-orange-400"
        },
        {
            icon: <Trophy size={24} />,
            title: "Gamification",
            description: "Build streaks, unlock achievements, and compete on leaderboards with your groups",
            color: "from-yellow-500 to-amber-400"
        },
        {
            icon: <Lightbulb size={24} />,
            title: "Expert Advice",
            description: "Get personalized recommendations from our wisdom database of habit formation tips",
            color: "from-green-500 to-emerald-400"
        },
        {
            icon: <Zap size={24} />,
            title: "Pomodoro Timer",
            description: "Integrated focus timer for deep work sessions and productive habit execution",
            color: "from-purple-500 to-violet-400"
        }
    ];

    const benefits = [
        "Build consistency with visual progress tracking",
        "Accountability through community and group sharing",
        "Data-driven insights on your habit patterns",
        "Personalized recommendations and guidance",
        "Gamified experience to stay motivated",
        "Simple, intuitive interface for daily use"
    ];

    return (
        <div
            ref={containerRef}
            className="relative min-h-screen bg-bg-primary overflow-x-hidden"
        >
            {/* Animated background elements */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        y: [0, -30, 0],
                        opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-10 left-10 w-72 h-72 bg-accent-primary/20 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        y: [0, 30, 0],
                        opacity: [0.2, 0.5, 0.2]
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute bottom-20 right-10 w-96 h-96 bg-accent-secondary/15 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        x: [0, 30, 0],
                        opacity: [0.15, 0.4, 0.15]
                    }}
                    transition={{ duration: 12, repeat: Infinity }}
                    className="absolute top-1/2 left-1/2 w-80 h-80 bg-purple-500/10 rounded-full blur-[120px]"
                />
            </div>

            {/* Hero Section */}
            <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20">
                {/* Background Elements */}
                <motion.div
                    style={{ opacity: starsOpacity }}
                    className="absolute inset-0 z-0"
                >
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                </motion.div>

                {/* Content */}
                <motion.div
                    style={{ opacity: heroOpacity }}
                    className="z-10 text-center px-4 max-w-5xl mx-auto"
                >
                    {/* Logo with glow */}
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="mb-8 relative inline-block"
                    >
                        <motion.div 
                            animate={{ 
                                boxShadow: [
                                    "0 0 20px rgba(14,165,233,0.3)",
                                    "0 0 40px rgba(14,165,233,0.6)",
                                    "0 0 20px rgba(14,165,233,0.3)"
                                ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-accent-primary/20 blur-xl rounded-full" 
                        />
                        <img src="/commetlogo.svg" alt="Commet" className="w-32 h-32 relative z-10" />
                    </motion.div>

                    {/* Main title with gradient and animation */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.8 }}
                        className="mb-6"
                    >
                        <motion.h1
                            className="text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-200 to-cyan-300 mb-3 tracking-tighter leading-tight"
                            animate={{ backgroundPosition: ["0%", "100%"] }}
                            transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                        >
                            COMMET
                        </motion.h1>
                        <motion.div
                            animate={{ width: ["0%", "100%"] }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                            className="h-1 bg-gradient-to-r from-transparent via-accent-primary to-transparent mx-auto"
                        />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="flex items-center justify-center gap-2 mb-6"
                    >
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        >
                            <Sparkles className="text-accent-primary" size={24} />
                        </motion.div>
                        <p className="text-lg md:text-xl text-transparent bg-clip-text bg-gradient-to-r from-accent-primary to-accent-secondary font-bold">
                            Transform Your Life Through Habits
                        </p>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="text-xl md:text-2xl text-text-secondary mb-8 font-light max-w-3xl mx-auto leading-relaxed"
                    >
                        Build meaningful habits with <span className="text-white font-semibold">precision tracking</span>, <span className="text-white font-semibold">community support</span>, and <span className="text-white font-semibold">intelligent insights</span>.
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="text-base md:text-lg text-text-tertiary max-w-2xl mx-auto mb-12"
                    >
                        The next generation habit tracking platform designed for individual growth and collective achievement.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
                    >
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Button
                                type="primary"
                                size="large"
                                onClick={() => navigate('/login')}
                                icon={<Rocket size={20} />}
                                className="h-14 px-8 text-lg font-semibold bg-accent-primary hover:bg-sky-400 border-none shadow-[0_0_30px_rgba(14,165,233,0.4)] hover:shadow-[0_0_50px_rgba(14,165,233,0.6)] transition-all duration-300 rounded-lg"
                            >
                                Start Mission
                            </Button>
                        </motion.div>
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Button
                                size="large"
                                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                                className="h-14 px-8 text-lg font-semibold bg-white/5 border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-sm transition-all duration-300 rounded-lg group"
                                icon={<ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                            >
                                Explore Features
                            </Button>
                        </motion.div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                        className="text-text-tertiary text-sm flex items-center justify-center gap-2"
                    >
                        <Flame size={16} className="text-orange-400" />
                        Join thousands building better habits with Commet
                        <Flame size={16} className="text-orange-400" />
                    </motion.div>
                </motion.div>

                {/* Scroll indicator */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
                >
                    <div className="w-6 h-10 border-2 border-accent-primary/50 rounded-full flex items-center justify-center">
                        <motion.div
                            animate={{ y: [0, 4, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-1 h-2 bg-accent-primary rounded-full"
                        />
                    </div>
                </motion.div>
            </div>

            {/* Vision Section */}
            <div className="py-32 bg-gradient-to-b from-bg-primary to-bg-secondary relative z-10 overflow-hidden">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="text-center mb-16"
                    >
                        <motion.div
                            className="inline-block mb-6"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                        >
                            <div className="px-6 py-3 rounded-full bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 border border-accent-primary/30">
                                <p className="text-accent-primary font-semibold flex items-center gap-2">
                                    <Star size={16} />
                                    Our Vision
                                </p>
                            </div>
                        </motion.div>
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
                            Why Commet Exists
                        </h2>
                        <p className="text-lg text-text-secondary max-w-3xl mx-auto leading-relaxed">
                            At Commet, we believe that lasting change comes from consistent, small actions. 
                            We're building a platform that makes habit formation intuitive, engaging, and social. 
                            By combining precision analytics with community support and AI-powered insights, 
                            we empower individuals to build the lives they want—one habit at a time.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Core Features Section */}
            <div id="features" className="py-32 relative z-10 bg-bg-primary">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        style={{ y: featuresY }}
                        className="text-center mb-20"
                    >
                        <motion.div
                            className="inline-block mb-6"
                            whileHover={{ scale: 1.1 }}
                        >
                            <div className="px-6 py-3 rounded-full bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 border border-accent-primary/30">
                                <p className="text-accent-primary font-semibold flex items-center gap-2">
                                    <Zap size={16} />
                                    Features
                                </p>
                            </div>
                        </motion.div>
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Powerful Features</h2>
                        <p className="text-xl text-text-secondary max-w-3xl mx-auto">
                            Everything you need to succeed in building and maintaining transformative habits.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.2 }}
                                onHoverStart={() => setHoveredFeature(index)}
                                onHoverEnd={() => setHoveredFeature(null)}
                                className="group cursor-pointer"
                            >
                                <motion.div
                                    animate={{
                                        y: hoveredFeature === index ? -10 : 0
                                    }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <Card className={`bg-gradient-to-br ${feature.gradient} border border-bg-tertiary hover:border-accent-primary/50 transition-all duration-300 h-full hover:shadow-[0_0_30px_rgba(14,165,233,0.2)] backdrop-blur-sm`}>
                                        <div className="mb-6 bg-bg-primary w-16 h-16 rounded-2xl flex items-center justify-center border border-bg-tertiary group-hover:border-accent-primary/50 transition-all duration-300">
                                            <motion.div
                                                animate={{
                                                    scale: hoveredFeature === index ? 1.2 : 1,
                                                    rotate: hoveredFeature === index ? 10 : 0
                                                }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                {feature.icon}
                                            </motion.div>
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                        <p className="text-text-secondary leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </Card>
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>

                    {/* All Features Grid */}
                    <div className="mt-20">
                        <motion.h3
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            className="text-2xl font-bold text-white mb-12 text-center"
                        >
                            Complete Feature Set
                        </motion.h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {coreFeatures.map((feature, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -5, scale: 1.02 }}
                                    className="bg-gradient-to-br from-bg-secondary/50 to-bg-secondary border border-bg-tertiary rounded-xl p-6 hover:border-white/20 transition-all duration-300 group overflow-hidden relative"
                                >
                                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                                    <div className="relative z-10 flex items-start gap-4">
                                        <motion.div
                                            whileHover={{ scale: 1.2, rotate: 10 }}
                                            className={`flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} p-2.5 text-white group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300`}
                                        >
                                            {feature.icon}
                                        </motion.div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-2">{feature.title}</h4>
                                            <p className="text-text-secondary text-sm leading-relaxed">{feature.description}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* How It Works Section */}
            <div className="py-32 bg-bg-secondary relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent-primary/30 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent-secondary/20 to-transparent" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <motion.div
                            className="inline-block mb-6"
                            whileHover={{ scale: 1.1 }}
                        >
                            <div className="px-6 py-3 rounded-full bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 border border-accent-secondary/30">
                                <p className="text-accent-secondary font-semibold flex items-center gap-2">
                                    <Rocket size={16} />
                                    Process
                                </p>
                            </div>
                        </motion.div>
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6">How Commet Works</h2>
                        <p className="text-lg text-text-secondary max-w-3xl mx-auto">
                            A simple, yet powerful process to help you build and maintain lasting habits.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-6">
                            {[
                                { num: 1, title: "Define Your Habits", desc: "Set up your habits with clear goals, frequency, priority levels, and personalized parameters.", color: "from-blue-500 to-cyan-500", icon: Target },
                                { num: 2, title: "Execute & Track", desc: "Complete your daily habits, log completions, and use built-in tools like the Pomodoro timer.", color: "from-cyan-500 to-blue-500", icon: CheckCircle2 },
                                { num: 3, title: "Analyze & Grow", desc: "Review detailed analytics, get personalized advice, and adjust your approach based on data.", color: "from-purple-500 to-pink-500", icon: BarChart3 },
                                { num: 4, title: "Connect & Celebrate", desc: "Share with communities, celebrate wins on leaderboards, and build accountability with friends.", color: "from-pink-500 to-purple-500", icon: Trophy }
                            ].map((step, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ x: 10 }}
                                    className="flex gap-6 group cursor-pointer"
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.2, rotate: 360 }}
                                        transition={{ duration: 0.5 }}
                                        className={`flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white font-bold text-2xl shadow-lg group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300`}
                                    >
                                        {step.num}
                                    </motion.div>
                                    <div className="pt-2">
                                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-accent-primary transition-colors">{step.title}</h3>
                                        <p className="text-text-secondary">{step.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="relative"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/20 to-accent-secondary/10 blur-[100px] rounded-3xl" />
                            <motion.div
                                animate={{
                                    y: [0, 10, 0],
                                    rotateZ: [0, 2, -2, 0]
                                }}
                                transition={{ duration: 6, repeat: Infinity }}
                                className="relative"
                            >
                                <Card className="bg-gradient-to-br from-bg-primary/90 to-bg-secondary/80 backdrop-blur-xl border border-bg-tertiary p-8 rounded-2xl shadow-2xl">
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between pb-4 border-b border-bg-tertiary">
                                            <h4 className="font-bold text-white text-lg">Your Progress</h4>
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                            >
                                                <Sparkles className="text-accent-primary" size={20} />
                                            </motion.div>
                                        </div>
                                        
                                        {[
                                            { label: 'Active Habits', value: '8', color: 'from-blue-500 to-blue-400' },
                                            { label: 'Current Streak', value: '21 Days', color: 'from-green-500 to-green-400' },
                                            { label: 'Completion Rate', value: '94%', color: 'from-yellow-500 to-yellow-400' }
                                        ].map((stat, idx) => (
                                            <div key={idx} className="space-y-2">
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-text-secondary font-medium">{stat.label}</span>
                                                    <span className={`font-bold text-transparent bg-clip-text bg-gradient-to-r ${stat.color}`}>{stat.value}</span>
                                                </div>
                                                <div className="h-2.5 bg-bg-tertiary rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        whileInView={{ width: `${parseInt(stat.value)}%` }}
                                                        viewport={{ once: true }}
                                                        transition={{ delay: 0.5 + idx * 0.1, duration: 1 }}
                                                        className={`h-full bg-gradient-to-r ${stat.color} rounded-full shadow-lg`}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <motion.div
                                            animate={{ opacity: [1, 0.7, 1] }}
                                            transition={{ duration: 3, repeat: Infinity }}
                                            className="pt-4 border-t border-bg-tertiary mt-6"
                                        >
                                            <div className="space-y-3 text-sm">
                                                {[
                                                    'Streaks maintained',
                                                    'Achievements unlocked',
                                                    'Community supported'
                                                ].map((text, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        whileInView={{ opacity: 1, x: 0 }}
                                                        viewport={{ once: true }}
                                                        transition={{ delay: 0.6 + i * 0.1 }}
                                                        className="flex items-center gap-3 text-text-secondary group hover:text-white transition-colors"
                                                    >
                                                        <motion.div
                                                            whileHover={{ scale: 1.3 }}
                                                            className="flex-shrink-0"
                                                        >
                                                            <CheckCircle2 size={18} className="text-green-400" />
                                                        </motion.div>
                                                        <span>{text}</span>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    </div>
                                </Card>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Benefits Section */}
            <div className="py-32 bg-bg-primary relative z-10 overflow-hidden">
                <motion.div
                    animate={{
                        y: [0, 20, 0]
                    }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-20 right-20 w-64 h-64 bg-accent-primary/5 rounded-full blur-[120px] pointer-events-none"
                />
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <motion.div
                            className="inline-block mb-6"
                            whileHover={{ scale: 1.1 }}
                        >
                            <div className="px-6 py-3 rounded-full bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 border border-accent-primary/30">
                                <p className="text-accent-primary font-semibold flex items-center gap-2">
                                    <Star size={16} />
                                    Benefits
                                </p>
                            </div>
                        </motion.div>
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Why Choose Commet?</h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {benefits.map((benefit, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -8, scale: 1.02 }}
                                className="group"
                            >
                                <div className="bg-gradient-to-br from-bg-secondary/80 to-bg-secondary/40 border border-bg-tertiary rounded-xl p-6 hover:border-accent-primary/50 hover:shadow-[0_0_30px_rgba(14,165,233,0.15)] transition-all duration-300 backdrop-blur-sm h-full">
                                    <div className="flex items-start gap-4">
                                        <motion.div
                                            whileHover={{ scale: 1.2, rotate: 10 }}
                                            className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-accent-primary/30 to-accent-secondary/20 flex items-center justify-center text-accent-primary mt-1 group-hover:shadow-[0_0_15px_rgba(14,165,233,0.3)] transition-all duration-300"
                                        >
                                            <CheckCircle2 size={24} />
                                        </motion.div>
                                        <p className="text-white font-medium leading-relaxed">{benefit}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="py-32 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-bg-primary via-bg-secondary to-bg-primary" />
                <motion.div
                    animate={{
                        y: [0, 30, 0],
                        opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute top-1/3 left-1/4 w-96 h-96 bg-accent-primary/10 rounded-full blur-[120px] pointer-events-none"
                />
                <motion.div
                    animate={{
                        y: [0, -30, 0],
                        opacity: [0.2, 0.5, 0.2]
                    }}
                    transition={{ duration: 12, repeat: Infinity, delay: 1 }}
                    className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-secondary/8 rounded-full blur-[120px] pointer-events-none"
                />
                <div className="relative z-10 max-w-4xl mx-auto px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <motion.div
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="mb-6"
                        >
                            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                                Ready to Transform Your <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-primary to-accent-secondary">
                                    Life Today?
                                </span>
                            </h2>
                        </motion.div>
                        <p className="text-xl text-text-secondary mb-12 max-w-2xl mx-auto leading-relaxed">
                            Start building better habits now. Join thousands of users who are already achieving their goals with Commet.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.div
                                whileHover={{ scale: 1.08, y: -5 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    type="primary"
                                    size="large"
                                    onClick={() => navigate('/signup')}
                                    icon={<Rocket size={20} />}
                                    className="h-16 px-12 text-lg font-bold bg-accent-primary hover:bg-sky-400 border-none rounded-xl shadow-[0_0_40px_rgba(14,165,233,0.4)] hover:shadow-[0_0_60px_rgba(14,165,233,0.6)] transition-all duration-300"
                                >
                                    Get Started Free
                                </Button>
                            </motion.div>
                            <motion.div
                                whileHover={{ scale: 1.08, y: -5 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    size="large"
                                    onClick={() => navigate('/login')}
                                    className="h-16 px-12 text-lg font-semibold bg-white/5 border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-sm transition-all duration-300 rounded-xl group"
                                    icon={<ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                                >
                                    Sign In
                                </Button>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-bg-primary border-t border-bg-tertiary py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <img src="/commetlogo.svg" alt="Logo" className="w-8 h-8" />
                                <span className="text-white font-bold text-lg">Commet</span>
                            </div>
                            <p className="text-text-tertiary text-sm">
                                Building the future of habit tracking, one habit at a time.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Product</h4>
                            <div className="space-y-2 text-text-secondary text-sm">
                                <p className="hover:text-white cursor-pointer transition-colors">Features</p>
                                <p className="hover:text-white cursor-pointer transition-colors">Pricing</p>
                                <p className="hover:text-white cursor-pointer transition-colors">Security</p>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Resources</h4>
                            <div className="space-y-2 text-text-secondary text-sm">
                                <p className="hover:text-white cursor-pointer transition-colors">Blog</p>
                                <p className="hover:text-white cursor-pointer transition-colors">Community</p>
                                <p className="hover:text-white cursor-pointer transition-colors">Support</p>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Connect</h4>
                            <div className="flex gap-4">
                                <Globe size={20} className="text-text-tertiary hover:text-white cursor-pointer transition-colors" />
                                <Shield size={20} className="text-text-tertiary hover:text-white cursor-pointer transition-colors" />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-bg-tertiary pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="text-text-tertiary text-sm">
                            © 2024 Commet Inc. All rights reserved.
                        </div>
                        <div className="flex gap-6 text-text-tertiary text-sm">
                            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
                            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
