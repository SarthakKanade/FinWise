import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const PlanWidget = ({ plan }) => {
    if (!plan || !plan.daily_limit) return null;

    const statusColors = {
        "On Track": "text-green-400 border-green-500/30 bg-green-500/10",
        "At Risk": "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
        "Critical": "text-red-400 border-red-500/30 bg-red-500/10"
    };

    const StatusIcon = {
        "On Track": CheckCircle,
        "At Risk": AlertTriangle,
        "Critical": AlertTriangle
    }[plan.status] || CheckCircle;

    const themeClass = statusColors[plan.status] || statusColors["On Track"];

    return (
        <div className={`p-4 rounded-2xl border ${themeClass.split(' ')[1]} ${themeClass.split(' ')[2]} backdrop-blur-md mb-4`}>
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">Daily Spend Limit</h3>
                    <div className="text-3xl font-bold text-white">
                        ${plan.daily_limit}
                    </div>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full border ${themeClass}`}>
                    <StatusIcon className="w-3 h-3" />
                    <span className="text-xs font-bold">{plan.status}</span>
                </div>
            </div>

            <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/10">
                <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 uppercase">Strategy</span>
                    <span className="text-sm font-medium text-blue-300">{plan.strategy}</span>
                </div>
                {plan.target_date && (
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] text-gray-400 uppercase">Target Date</span>
                        <span className="text-sm font-medium text-white">
                            {new Date(plan.target_date).toLocaleDateString()}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlanWidget;
