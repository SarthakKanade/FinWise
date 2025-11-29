import React from 'react';
import { User, Shield, Zap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProfileView = ({ userData, onClose }) => {
    const data = userData?.data || {};
    const role = data.role || "Survivor";
    const archetype = data.archetype || "Unknown";
    const avatarUrl = userData?.avatar_url;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-gray-900 border border-white/10 rounded-3xl p-6 w-full max-w-md relative overflow-hidden shadow-2xl"
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors z-20"
                >
                    <X className="w-5 h-5 text-white" />
                </button>

                {/* Avatar Section */}
                <div className="flex flex-col items-center mb-6 relative z-10">
                    <div className="relative w-32 h-32 mb-4">
                        <div className="w-full h-full rounded-full border-4 border-blue-500/30 overflow-hidden bg-gray-800 flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                            {avatarUrl ? (
                                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-16 h-16 text-gray-500" />
                            )}
                        </div>
                        {/* Glow Effect */}
                        <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full -z-10"></div>
                    </div>

                    <h2 className="text-3xl font-bold text-white mb-1">{userData?.name || "User"}</h2>
                    <div className="flex gap-2 mt-2">
                        <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 flex items-center gap-1">
                            <Shield className="w-3 h-3" /> {role}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30 flex items-center gap-1">
                            <Zap className="w-3 h-3" /> {archetype}
                        </span>
                        {data.age && (
                            <span className="px-3 py-1 rounded-full bg-gray-700/50 text-gray-300 text-xs font-bold border border-gray-600 flex items-center gap-1">
                                Lvl {data.age}
                            </span>
                        )}
                    </div>
                </div>

                {/* Stats / Tags Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                    {Object.entries(data).map(([key, value]) => {
                        if (['role', 'archetype', 'age', 'name', 'context_complete'].includes(key)) return null;
                        return (
                            <div key={key} className="bg-gray-800/50 p-3 rounded-xl border border-white/5">
                                <span className="text-xs text-gray-400 uppercase font-bold block mb-1">{key.replace(/_/g, ' ')}</span>
                                <span className="text-sm text-white font-medium truncate block">{value.toString()}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Background Decoration */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none"></div>
            </motion.div>
        </div>
    );
};

export default ProfileView;
