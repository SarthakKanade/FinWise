import React from 'react';
import { User, Shield, Zap } from 'lucide-react';

const IdentityCard = ({ userData }) => {
    const data = userData?.data || {};
    const role = data.role || "Survivor";
    const archetype = data.archetype || "Unknown";
    const avatarUrl = userData?.avatar_url;

    return (
        <div className="bg-gray-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex items-center gap-6 relative overflow-hidden group mt-4">
            {/* Avatar Section */}
            <div className="relative w-24 h-24 shrink-0">
                <div className="w-full h-full rounded-full border-2 border-white/20 overflow-hidden bg-gray-800 flex items-center justify-center relative z-10">
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <User className="w-10 h-10 text-gray-500" />
                    )}
                </div>
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full -z-10 group-hover:bg-blue-500/40 transition-all duration-500"></div>
            </div>

            {/* Info Section */}
            <div className="flex-1">
                <h2 className="text-2xl font-bold text-white mb-1">{userData?.name || "User"}</h2>
                <div className="flex flex-wrap gap-2">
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

            {/* Background Decoration */}
            <div className="absolute right-0 top-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full pointer-events-none"></div>
        </div>
    );
};

export default IdentityCard;
