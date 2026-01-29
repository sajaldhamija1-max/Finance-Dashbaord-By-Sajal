"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ReferenceLine } from 'recharts';

export default function MarginWalkChart({ data }) {
    if (!data) return <div className="text-center text-gray-400 py-10">No data available</div>;

    // Data represents Global percentages: { Sales: 100, COGS: 60, Rent: 5, Staff: 10, Other: 10, EBITDA: 15 }
    // Transform for Waterfall
    const steps = [
        { name: 'Sales', val: 100, start: 0, end: 100, fill: '#3b82f6' },
        { name: 'COGS', val: -data.COGS, start: 100 - data.COGS, end: 100, fill: '#ef4444' },
        // Rolling down
    ];

    let current = 100 - data.COGS;
    steps.push({ name: 'Staff', val: -data.Staff, start: current - data.Staff, end: current, fill: '#f59e0b' });
    current -= data.Staff;

    steps.push({ name: 'Rent', val: -data.Rent, start: current - data.Rent, end: current, fill: '#f59e0b' });
    current -= data.Rent;

    steps.push({ name: 'Others', val: -data.Other, start: current - data.Other, end: current, fill: '#f59e0b' });
    current -= data.Other;

    steps.push({ name: 'EBITDA', val: data.EBITDA, start: 0, end: data.EBITDA, fill: data.EBITDA > 0 ? '#10b981' : '#ef4444' });

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart
                    data={steps}
                    margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} unit="%" tickLine={false} axisLine={false} />
                    <Tooltip
                        contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff' }}
                        formatter={(val, name, props) => [`${Math.abs(props.payload.val).toFixed(1)}%`, name]}
                    />
                    <ReferenceLine y={0} stroke="#94a3b8" />
                    <Bar dataKey="end" radius={[4, 4, 4, 4]}>
                        {
                            steps.map((entry, index) => (
                                // Recharts workaround for waterfall: we need arrays for range, but Bar only takes one val. 
                                // To do range bars properly in Recharts we use [min, max] but that requires a different data shape.
                                // For simplicity, we can just use simple bars if we stack them transparently, but that's complex.
                                // Actually, Recharts 'Bar' accepts array [start, end] as value!
                                <Cell key={index} fill={entry.fill} />
                            ))
                        }
                    </Bar>
                    {/* 
            Recharts Bar accepts [min, max] data. 
            So we redo the data structure.
           */}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Redo Component with correct Range Data concept
export function MarginWalkChartFixed({ data }) {
    if (!data) return <div className="text-center text-gray-400 py-10">No data available</div>;

    let current = 100;
    const steps = [];

    // Sales (Full Bar)
    steps.push({ name: 'Sales', range: [0, 100], value: 100, fill: '#3b82f6' });

    // Deductions
    const addStep = (label, pct, color) => {
        steps.push({ name: label, range: [current - pct, current], value: -pct, fill: color });
        current -= pct;
    };

    addStep('COGS', data.COGS || 0, '#ef4444');
    addStep('Staff', data.Staff || 0, '#f59e0b');
    addStep('Rent', data.Rent || 0, '#f59e0b');
    addStep('Other', data.Other || 0, '#f59e0b');

    // Final
    steps.push({ name: 'EBITDA', range: [0, current], value: current, fill: current >= 0 ? '#10b981' : '#ef4444' });

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart
                    data={steps}
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} unit="%" tickLine={false} axisLine={false} />
                    <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                return (
                                    <div style={{ background: '#0f172a', border: '1px solid #334155', padding: '0.5rem', borderRadius: '4px' }}>
                                        <div style={{ color: '#94a3b8', marginBottom: '4px' }}>{payload[0].payload.name}</div>
                                        <div style={{ color: '#fff', fontWeight: 'bold' }}>{payload[0].payload.value.toFixed(1)}%</div>
                                    </div>
                                )
                            }
                            return null;
                        }}
                    />
                    <ReferenceLine y={0} stroke="#94a3b8" />
                    <Bar dataKey="range" radius={[4, 4, 4, 4]}>
                        {steps.map((entry, index) => <Cell key={index} fill={entry.fill} />)}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
