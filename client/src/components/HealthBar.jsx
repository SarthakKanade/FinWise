import React from 'react';
import { motion } from 'framer-motion';

const HealthBar = ({ hp }) => {
    let colorClass = 'bg-gradient-to-r from-green-400 to-green-600';
    let shadowClass = 'shadow-[0_0_20px_rgba(74,222,128,0.5)]';

    // Tracking Mode (Always 100%)
    if (hp === 100) {
        return (
            <div className="w-full max-w-md mx-auto mt-8 px-4">
                <div className="flex justify-between mb-2 items-end">
                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Tracking Mode</span>
                    <span className="text-xs text-blue-400">∞</span>
                </div>
                <div className="w-full bg-gray-800/50 rounded-full h-2 p-0.5 backdrop-blur-sm border border-white/5">
                    <div className="h-full rounded-full bg-blue-500/50 w-full"></div>
                </div>
            </div>
        );
    }

    if (hp < 30) {
        colorClass = 'bg-gradient-to-r from-red-500 to-red-700';
        shadowClass = 'shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-pulse-glow';
    } else if (hp < 70) {
        colorClass = 'bg-gradient-to-r from-yellow-400 to-yellow-600';
        shadowClass = 'shadow-[0_0_20px_rgba(250,204,21,0.5)]';
    }

    return (
        <div className="w-full max-w-md mx-auto mt-8 px-4">
            <div className="flex justify-between mb-2 items-end">
                <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Budget Health</span>
                <motion.span
                    key={hp}
                    initial={{ scale: 1.5, color: '#fff' }}
                    animate={{ scale: 1, color: '#fff' }}
                    className="text-2xl font-bold font-mono"
                >
                    {hp}%
                </motion.span>
            </div>

            <div className="w-full bg-gray-800/50 rounded-full h-8 p-1 backdrop-blur-sm border border-white/5 relative overflow-hidden">
                <motion.div
                    className={`h-full rounded-full ${colorClass} ${shadowClass} relative`}
                    initial={{ width: 0 }}
                    animate={{ width: `${hp}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 15 }}
                >
                    {/* Shine effect */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-white/30 rounded-t-full"></div>

                    {/* Particles (simplified as dots) */}
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-white rounded-full opacity-50"></div>
                </motion.div>
            </div>
        </div>
    );
};

export default HealthBar;
