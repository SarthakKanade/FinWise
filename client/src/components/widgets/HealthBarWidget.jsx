import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Activity } from 'lucide-react';

const HealthBarWidget = ({ value }) => {
    // Value is HP (0-100)
    let colorClass = 'from-green-400 to-green-600';
    let textColor = 'text-green-400';
    let icon = <Heart className={`w-5 h-5 ${textColor} fill-current`} />;

    if (value < 30) {
        colorClass = 'from-red-500 to-red-700';
        textColor = 'text-red-500';
        icon = <Activity className={`w-5 h-5 ${textColor} animate-pulse`} />;
    } else if (value < 70) {
        colorClass = 'from-yellow-400 to-yellow-600';
        textColor = 'text-yellow-400';
    }

    return (
        <div className="glass-card p-6 relative overflow-hidden flex flex-col justify-center min-h-[200px]">
            <div className="flex justify-between items-end mb-6">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl bg-gray-800 border border-white/5 shadow-inner`}>
                        {icon}
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Health</h3>
                        <p className={`text-xs ${textColor} font-medium`}>
                            {value < 30 ? 'CRITICAL' : value < 70 ? 'CAUTION' : 'STABLE'}
                        </p>
                    </div>
                </div>
                <span className={`text-4xl font-black italic ${textColor} drop-shadow-md`}>
                    {value}<span className="text-lg not-italic opacity-50">%</span>
                </span>
            </div>

            {/* RPG Health Bar Container */}
            <div className="relative w-full h-8 bg-gray-900 rounded-md border-2 border-gray-700 shadow-inner overflow-hidden">
                {/* Background Grid/Segments */}
                <div className="absolute inset-0 w-full h-full flex" style={{ opacity: 0.1 }}>
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="flex-1 border-r border-white/30 h-full"></div>
                    ))}
                </div>

                {/* The Bar */}
                <motion.div
                    className={`h-full bg-gradient-to-r ${colorClass} relative`}
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 15 }}
                >
                    {/* Shine Effect */}
                    <div className="absolute top-0 left-0 w-full h-[50%] bg-white/20"></div>

                    {/* Pulse Glow for Low Health */}
                    {value < 30 && (
                        <div className="absolute inset-0 bg-red-400/30 animate-pulse"></div>
                    )}
                </motion.div>
            </div>

            <p className="text-xs text-gray-500 mt-4 text-right font-mono">
                HP: {value} / 100
            </p>
        </div>
    );
};

export default HealthBarWidget;
