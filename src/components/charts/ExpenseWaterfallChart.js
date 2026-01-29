"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ReferenceLine } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const val = payload[0].value;
        // For waterfall intermediate bars, value might be array [min, max], but here we might simplify
        // Actually for simple waterfall we usually use [start, end].
        // Let's print the 'value' passed in payload.
        // If we use stacked bars, it's different.

        return (
            <div style={{
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '1rem',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}>
                <p style={{ margin: '0 0 0.5rem', color: '#94a3b8', fontSize: '0.875rem' }}>{label}</p>
                <div style={{ color: payload[0].fill, fontSize: '0.9rem', fontWeight: 600 }}>
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(payload[0].payload.delta || payload[0].value)}
                </div>
            </div>
        );
    }
    return null;
};

export default function ExpenseWaterfallChart({ data, kpis }) {
    if (!kpis) return <div className="text-center text-gray-400 py-10">No data available</div>;

    // Transform data for Waterfall
    // Start: Revenue
    // Deduct: COGS
    // Deduct: Expenses (by category if available) or Total Expenses
    // End: EBITDA

    // Create waterfall steps
    const steps = [];

    // 1. Revenue
    steps.push({
        name: 'Revenue',
        value: kpis.revenue,
        fill: '#3b82f6',
        delta: kpis.revenue
    });

    let currentLevel = kpis.revenue;

    // 2. COGS
    steps.push({
        name: 'COGS',
        value: [currentLevel - kpis.cogs, currentLevel],
        fill: '#ef4444',
        delta: -kpis.cogs
    });
    currentLevel -= kpis.cogs;

    // 3. Expenses (Top 3 categories + Others if available in data)
    // data prop here is 'expenseWaterfall' array from processor
    if (data && data.length > 0) {
        data.forEach(exp => {
            steps.push({
                name: exp.name,
                value: [currentLevel - exp.value, currentLevel],
                fill: '#f59e0b',
                delta: -exp.value
            });
            currentLevel -= exp.value;
        });
    } else {
        steps.push({
            name: 'Expenses',
            value: [currentLevel - kpis.expenses, currentLevel],
            fill: '#f59e0b',
            delta: -kpis.expenses
        });
        currentLevel -= kpis.expenses;
    }

    // 4. EBITDA (Final)
    // Ensure precise match despite floats
    steps.push({
        name: 'EBITDA',
        value: kpis.ebitda,
        fill: kpis.ebitda >= 0 ? '#10b981' : '#ef4444',
        delta: kpis.ebitda
    });

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart
                    data={steps}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `₹${val / 1000}k`} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <ReferenceLine y={0} stroke="#94a3b8" />
                    <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                        {
                            steps.map((entry, index) => (
                                <Cell key={index} fill={entry.fill} />
                            ))
                        }
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
