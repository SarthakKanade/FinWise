import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SpendingTrendChart = ({ transactions }) => {
    const data = useMemo(() => {
        if (!transactions || transactions.length === 0) return [];

        // Group by Date
        const grouped = transactions.reduce((acc, t) => {
            if (t.transaction_type === 'expense') {
                const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                acc[date] = (acc[date] || 0) + t.amount;
            }
            return acc;
        }, {});

        // Convert to Array and Sort (Last 7 Days for simplicity, or all)
        return Object.entries(grouped)
            .map(([date, amount]) => ({ date, amount }))
            .slice(-7); // Show last 7 active days
    }, [transactions]);

    if (data.length === 0) return (
        <div className="chart-container flex items-center justify-center text-gray-500 text-sm">
            No spending data yet.
        </div>
    );

    return (
        <div className="glass-card p-4">
            <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Spending Trend (Last 7 Days)</h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis
                            dataKey="date"
                            stroke="#9ca3af"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px' }}
                            itemStyle={{ color: '#e5e7eb' }}
                            labelStyle={{ color: '#9ca3af' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#8b5cf6"
                            fillOpacity={1}
                            fill="url(#colorSpend)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default SpendingTrendChart;
