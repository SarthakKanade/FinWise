import React from 'react';
import { motion } from 'framer-motion';
import { Target, Trophy } from 'lucide-react';

const TargetProgressWidget = ({ value }) => {
    // Value is Percentage (0-100)
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
        <div className="glass-card p-6 relative overflow-hidden flex flex-col items-center justify-center min-h-[200px]">
            <div className="absolute top-4 left-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Goal</h3>
            </div>

            {/* Circular Progress */}
            <div className="relative w-32 h-32 mt-2">
                <svg className="w-full h-full transform -rotate-90">
                    {/* Background Circle */}
                    <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke="#374151"
                        strokeWidth="8"
                        fill="transparent"
                    />
                    {/* Progress Circle */}
                    <motion.circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        strokeLinecap="round"
                    />
                    {/* Gradient Definition */}
                    <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#c084fc" />
                            <stop offset="100%" stopColor="#e879f9" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-white">{value}%</span>
                    {value >= 100 && <Trophy className="w-4 h-4 text-yellow-400 animate-bounce" />}
                </div>
            </div>

            <p className="text-xs text-gray-500 mt-4 text-center">
                {value >= 100 ? "Goal Achieved! 🎉" : "Keep pushing!"}
            </p>
        </div>
    );
};

export default TargetProgressWidget;
