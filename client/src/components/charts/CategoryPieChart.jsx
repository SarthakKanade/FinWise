import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

const CategoryPieChart = ({ transactions }) => {
    const data = useMemo(() => {
        if (!transactions || transactions.length === 0) return [];

        const grouped = transactions.reduce((acc, t) => {
            if (t.transaction_type === 'expense') {
                const cat = t.category || 'Uncategorized';
                acc[cat] = (acc[cat] || 0) + t.amount;
            }
            return acc;
        }, {});

        return Object.entries(grouped)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Top 5 Categories
    }, [transactions]);

    if (data.length === 0) return (
        <div className="chart-container flex items-center justify-center text-gray-500 text-sm">
            No expense data yet.
        </div>
    );

    return (
        <div className="glass-card p-4">
            <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Top Expenses</h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px' }}
                            itemStyle={{ color: '#e5e7eb' }}
                        />
                        <Legend
                            layout="vertical"
                            verticalAlign="middle"
                            align="right"
                            iconSize={8}
                            wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default CategoryPieChart;
