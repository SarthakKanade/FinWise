import React, { useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const CoachMessage = () => {
    const { aiMessage } = useContext(UserContext);

    if (!aiMessage) return null;

    return (
        <div className="max-w-lg mx-auto px-4 mt-8 mb-4 relative z-10">
            <AnimatePresence mode='wait'>
                <motion.div
                    key={aiMessage}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                    className="glass-card rounded-3xl rounded-tl-none p-6 relative group"
                >
                    {/* Decorative Elements */}
                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-3xl rounded-tl-none pointer-events-none"></div>

                    <div className="flex items-start gap-4">
                        <div className="flex-1">
                            <p className="text-gray-100 text-lg leading-relaxed font-medium tracking-wide">
                                {aiMessage}
                            </p>
                        </div>
                    </div>

                    <div className="absolute -top-8 left-0 flex items-center gap-2">
                        <span className="text-xs font-bold text-blue-400 uppercase tracking-[0.2em] bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">
                            The Coach
                        </span>
                    </div>

                    {/* Tail */}
                    <div className="absolute -top-3 -left-[1px] w-4 h-4 bg-gray-900/60 border-l border-t border-white/5 transform -rotate-45"></div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default CoachMessage;
