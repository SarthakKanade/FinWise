import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Avatar = ({ hp }) => {
    let emoji = '😎'; // Rich
    let stateText = 'Living Large';
    let color = 'text-green-400';
    let glow = 'drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]';

    if (hp <= 0) {
        emoji = '💀';
        stateText = 'Bankrupt';
        color = 'text-gray-500';
        glow = 'drop-shadow-[0_0_15px_rgba(107,114,128,0.5)]';
    } else if (hp < 30) {
        emoji = '😰'; // Worried
        stateText = 'Panic Mode';
        color = 'text-red-500';
        glow = 'drop-shadow-[0_0_25px_rgba(239,68,68,0.6)]';
    } else if (hp < 70) {
        emoji = '🙂'; // Happy/Okay
        stateText = 'Doing Okay';
        color = 'text-yellow-400';
        glow = 'drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]';
    }

    return (
        <div className="flex flex-col items-center justify-center my-10 relative">
            {/* Background Glow Circle */}
            <div className={`absolute w-48 h-48 rounded-full opacity-10 blur-3xl ${color.replace('text-', 'bg-')}`}></div>

            <AnimatePresence mode='wait'>
                <motion.div
                    key={emoji}
                    initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0, rotate: 20 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className={`text-9xl filter ${glow} cursor-pointer hover:scale-110 transition-transform duration-300`}
                    whileHover={{ rotate: [0, -10, 10, -10, 10, 0] }}
                >
                    {emoji}
                </motion.div>
            </AnimatePresence>

            <motion.p
                key={stateText}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`mt-4 text-2xl font-black ${color} tracking-widest uppercase bg-clip-text text-transparent bg-gradient-to-r from-current to-white`}
            >
                {stateText}
            </motion.p>
        </div>
    );
};

export default Avatar;
