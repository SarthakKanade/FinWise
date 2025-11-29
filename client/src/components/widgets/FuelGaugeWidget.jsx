import React from 'react';
import { motion } from 'framer-motion';
import { Fuel } from 'lucide-react';

const FuelGaugeWidget = ({ value }) => {
    // Value is "Days Left" (e.g., 15.5)
    // Max capacity assumed around 30 days for visual scaling
    const maxDays = 30;
    const clampedValue = Math.min(maxDays, Math.max(0, value));

    // Calculate rotation: -90deg (Empty) to 90deg (Full)
    // 0 days = -90deg, 30 days = 90deg
    const rotation = -90 + (clampedValue / maxDays) * 180;

    let colorClass = 'text-green-400';
    let needleColor = '#4ade80'; // green-400

    if (value < 7) {
        colorClass = 'text-red-500 animate-pulse';
        needleColor = '#ef4444'; // red-500
    } else if (value < 14) {
        colorClass = 'text-yellow-400';
        needleColor = '#facc15'; // yellow-400
    }

    return (
        <div className="glass-card p-6 relative overflow-hidden flex flex-col items-center justify-center min-h-[200px]">
            <div className="absolute top-4 left-4 flex items-center gap-2">
                <Fuel className={`w-5 h-5 ${colorClass}`} />
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Runway</h3>
            </div>

            {/* SVG Gauge */}
            <div className="relative w-48 h-24 mt-8">
                <svg viewBox="0 0 200 100" className="w-full h-full overflow-visible">
                    {/* Background Arc */}
                    <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#374151" strokeWidth="12" strokeLinecap="round" />

                    {/* Colored Zones (Optional overlay or gradient) */}
                    {/* Low Fuel Zone */}
                    <path d="M 20 100 A 80 80 0 0 1 60 45" fill="none" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" opacity="0.3" />

                    {/* Needle */}
                    <motion.g
                        initial={{ rotate: -90 }}
                        animate={{ rotate: rotation }}
                        transition={{ type: "spring", stiffness: 60, damping: 15 }}
                        style={{ originX: "100px", originY: "100px" }} // Rotate around center bottom
                    >
                        <line x1="100" y1="100" x2="100" y2="30" stroke={needleColor} strokeWidth="4" strokeLinecap="round" />
                        <circle cx="100" cy="100" r="6" fill="#1f2937" stroke={needleColor} strokeWidth="2" />
                    </motion.g>
                </svg>

                {/* Labels */}
                <div className="absolute -bottom-6 left-0 text-xs text-red-500 font-bold">E</div>
                <div className="absolute -bottom-6 right-0 text-xs text-green-500 font-bold">F</div>
            </div>

            {/* Digital Readout */}
            <div className="mt-4 text-center">
                <span className={`text-3xl font-mono font-bold ${colorClass}`}>
                    {value}
                </span>
                <span className="text-xs text-gray-500 block uppercase tracking-widest">Days Left</span>
            </div>
        </div>
    );
};

export default FuelGaugeWidget;
