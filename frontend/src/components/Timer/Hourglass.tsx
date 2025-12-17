import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from 'antd';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface HourglassProps {
    duration?: number; // in minutes
    onComplete?: () => void;
    isRunning?: boolean; // optional externally-controlled running state
}

const Hourglass: React.FC<HourglassProps> = ({ duration = 15, onComplete, isRunning }) => {
    const [timeLeft, setTimeLeft] = useState(duration * 60);
    const [isActive, setIsActive] = useState(Boolean(isRunning));

    // Sync externally-controlled running state when provided
    useEffect(() => {
        if (typeof isRunning === 'boolean') setIsActive(isRunning);
    }, [isRunning]);

    useEffect(() => {
        let interval: number | null = null;
        if (isActive && timeLeft > 0) {
            interval = window.setInterval(() => {
                setTimeLeft((t) => t - 1);
            }, 1000);
        }

        if (timeLeft === 0 && isActive) {
            setIsActive(false);
            onComplete?.();
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, timeLeft, onComplete]);

    const toggleTimer = () => setIsActive((s) => !s);
    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(duration * 60);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // Calculate sand flow animation based on progress
    const progress = 1 - timeLeft / (duration * 60);
    
    // (Removed unused SandParticles component — decorative only)

    return (
        <div className="flex flex-col items-center">
            {/* SVG-based Hourglass with realistic sand flow */}
            <svg
                width="200"
                height="300"
                viewBox="0 0 200 300"
                className="mb-12 drop-shadow-[0_0_20px_rgba(14,165,233,0.3)]"
            >
                {/* Define gradient for glass effect */}
                <defs>
                    <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                        <stop offset="50%" stopColor="rgba(255,255,255,0.05)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
                    </linearGradient>
                    <linearGradient id="sandGradient" x1="0%" y1="0%" x2="100%">
                        <stop offset="0%" stopColor="#0ea5e9" />
                        <stop offset="50%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                </defs>

                {/* Frame - Top Connector */}
                <rect x="70" y="0" width="60" height="15" fill="#4b5563" rx="2" />

                {/* Top Bulb - Glass */}
                <ellipse cx="100" cy="50" rx="50" ry="55" fill="url(#glassGradient)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                
                {/* Top Bulb - Sand (emptying) */}
                <motion.ellipse
                    cx="100"
                    cy={70 - (progress * 35)}
                    rx={48 * (1 - progress * 0.3)}
                    ry={Math.max(5, 50 - progress * 45)}
                    fill="url(#sandGradient)"
                    opacity={1 - progress * 0.5}
                    animate={{
                        cy: 70 - (progress * 35),
                        rx: 48 * (1 - progress * 0.3),
                        ry: Math.max(5, 50 - progress * 45)
                    }}
                    transition={{ duration: 0.5, ease: "linear" }}
                />

                {/* Connector - Narrow Passage */}
                <rect x="95" y="105" width="10" height="20" fill="#2a3140" rx="2" />
                
                {/* Falling sand stream */}
                {isActive && (
                    <motion.line
                        x1="100"
                        y1="120"
                        x2="100"
                        y2="160"
                        stroke="#0ea5e9"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                    />
                )}

                {/* Falling Sand Particles */}
                <g>
                    {isActive && [...Array(6)].map((_, i) => (
                        <motion.circle
                            key={i}
                            cx="100"
                            cy="120"
                            r="1.5"
                            fill="#0ea5e9"
                            animate={{
                                y: [0, 100],
                                opacity: [1, 0]
                            }}
                            transition={{
                                duration: 1.2,
                                delay: (i * 0.2) % 1,
                                repeat: Infinity,
                                ease: 'linear'
                            }}
                        />
                    ))}
                </g>

                {/* Bottom Bulb - Glass */}
                <ellipse cx="100" cy="250" rx="50" ry="55" fill="url(#glassGradient)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                
                {/* Bottom Bulb - Sand (accumulating) */}
                <motion.path
                    d={`M ${100 - 48} ${280 - (progress * 50)} Q ${100 - 48} ${290 - (progress * 50)}, ${100} ${295 - (progress * 50)} Q ${100 + 48} ${290 - (progress * 50)}, ${100 + 48} ${280 - (progress * 50)} L ${100 + 48} ${300} Q ${100 + 48} ${305} ${100} ${305} Q ${100 - 48} ${305} ${100 - 48} ${300} Z`}
                    fill="url(#sandGradient)"
                    opacity={Math.min(1, progress + 0.3)}
                    animate={{
                        d: `M ${100 - 48 * Math.max(0.2, 1 - progress)} ${280 - (progress * 50)} Q ${100 - 48 * Math.max(0.2, 1 - progress)} ${290 - (progress * 50)}, ${100} ${295 - (progress * 50)} Q ${100 + 48 * Math.max(0.2, 1 - progress)} ${290 - (progress * 50)}, ${100 + 48 * Math.max(0.2, 1 - progress)} ${280 - (progress * 50)} L ${100 + 48} ${300} Q ${100 + 48} ${305} ${100} ${305} Q ${100 - 48} ${305} ${100 - 48} ${300} Z`
                    }}
                    transition={{ duration: 0.5, ease: "linear" }}
                />

                {/* Frame - Bottom Connector */}
                <rect x="70" y="285" width="60" height="15" fill="#4b5563" rx="2" />
            </svg>

            {/* Timer Display */}
            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 mb-8 font-mono tracking-widest drop-shadow-[0_4px_10px_rgba(14,165,233,0.3)] tabular-nums">
                {formatTime(timeLeft)}
            </div>

            {/* Control Buttons */}
            <div className="flex gap-8">
                <Button
                    type="primary"
                    shape="circle"
                    icon={isActive ? <Pause size={32} fill="white" /> : <Play size={32} className="ml-1" fill="white" />}
                    onClick={toggleTimer}
                    style={{ width: '80px', height: '80px' }}
                    className={`
                        border-none flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95
                        ${isActive
                            ? 'bg-gradient-to-tr from-yellow-500 to-orange-500 shadow-[0_0_30px_rgba(245,158,11,0.4)]'
                            : 'bg-gradient-to-tr from-accent-primary to-blue-600 shadow-[0_0_30px_rgba(14,165,233,0.4)]'
                        }
                    `}
                />
                <Button
                    type="default"
                    shape="circle"
                    icon={<RotateCcw size={24} />}
                    onClick={resetTimer}
                    style={{ width: '80px', height: '80px' }}
                    className="bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all duration-300"
                />
            </div>

            {/* Status Indicator */}
            <div className="mt-10 text-center">
                <div className={`
                    inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-opacity-20 backdrop-blur-sm transition-all duration-500
                    ${isActive
                        ? 'bg-accent-primary/20 border-accent-primary/50 text-accent-primary'
                        : 'bg-gray-800/50 border-gray-700 text-gray-500'
                    }
                `}>
                    <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-accent-primary animate-pulse' : 'bg-gray-500'}`}></div>
                    <span className="text-sm font-bold tracking-widest uppercase">
                        {isActive ? 'Session Active' : 'Session Ready'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Hourglass;
