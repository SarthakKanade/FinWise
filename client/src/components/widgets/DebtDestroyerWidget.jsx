import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Bomb } from 'lucide-react';

const DebtDestroyerWidget = ({ value }) => {
    // Value is Debt Amount Remaining
    return (
        <div className="glass-card p-6 relative overflow-hidden border-red-500/30 border flex flex-col justify-between min-h-[200px]">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none"
                style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000, #000 10px, #ef4444 10px, #ef4444 20px)' }}>
            </div>

            <div className="flex justify-between items-start z-10">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-red-500/20 rounded-lg">
                        <Bomb className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Debt Threat</h3>
                        <p className="text-xs text-red-400">Crisis Mode Active</p>
                    </div>
                </div>
            </div>

            <div className="text-center z-10 my-4">
                <span className="text-4xl font-mono font-bold text-red-500 drop-shadow-lg">
                    ${value}
                </span>
                <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Remaining</p>
            </div>

            {/* Hazard Bar */}
            <div className="w-full bg-gray-900 h-6 rounded-sm overflow-hidden border border-red-500/30 relative z-10">
                <motion.div
                    className="h-full bg-red-600 relative"
                    initial={{ width: "100%" }}
                    animate={{ width: "100%" }}
                >
                    {/* Stripes Overlay */}
                    <div className="absolute inset-0 w-full h-full"
                        style={{
                            backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)',
                            backgroundSize: '1rem 1rem'
                        }}
                    />
                </motion.div>
            </div>

            <p className="text-xs text-red-400/80 mt-2 text-center z-10 font-mono">
                ⚠ PRIORITY: ELIMINATE IMMEDIATELY
            </p>
        </div>
    );
};

export default DebtDestroyerWidget;
