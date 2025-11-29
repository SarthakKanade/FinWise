import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const PlanProgressChart = ({ plan, transactions }) => {
    if (!plan || !plan.daily_limit) return null;

    // Calculate today's spend
    const today = new Date().toLocaleDateString();
    const todaySpend = transactions
        .filter(t => new Date(t.date).toLocaleDateString() === today && t.transaction_type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const data = [
        { name: 'Limit', amount: plan.daily_limit, fill: '#3b82f6' }, // Blue
        { name: 'Spent', amount: todaySpend, fill: todaySpend > plan.daily_limit ? '#ef4444' : '#10b981' } // Red if over, Green if under
    ];

    return (
        <div className="glass-card p-4">
            <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Today's Plan</h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <XAxis type="number" hide />
                        <YAxis
                            dataKey="name"
                            type="category"
                            axisLine={false}
                            tickLine={false}
                            stroke="#9ca3af"
                            fontSize={12}
                            width={40}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px' }}
                        />
                        <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-2 text-center">
                <span className={`text-sm font-bold ${todaySpend > plan.daily_limit ? 'text-red-400' : 'text-green-400'}`}>
                    ${Math.abs(plan.daily_limit - todaySpend).toFixed(2)}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                    {todaySpend > plan.daily_limit ? 'Over Limit' : 'Remaining'}
                </span>
            </div>
        </div>
    );
};

export default PlanProgressChart;
