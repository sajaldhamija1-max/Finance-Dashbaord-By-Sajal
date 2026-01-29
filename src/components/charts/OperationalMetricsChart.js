"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '1rem',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}>
                <p style={{ margin: '0 0 0.5rem', color: '#94a3b8', fontSize: '0.875rem' }}>{label}</p>
                {payload.map((pld, index) => (
                    <div key={index} style={{ color: pld.color, fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                        {pld.name}: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(pld.value)}
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default function OperationalMetricsChart({ data, metric = 'AOV' }) {
    if (!data || data.length === 0) return <div className="text-center text-gray-400 py-10">No data available</div>;

    // Sort by metric descending
    const sortedData = [...data].sort((a, b) => b[metric] - a[metric]).slice(0, 10);

    let color = '#3b82f6';
    if (metric === 'RentPerSqFt') color = '#f59e0b';
    if (metric === 'AvgEmployeeCost') color = '#ec4899';

    return (
        <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
                <BarChart
                    data={sortedData}
                    margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="City" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <Bar dataKey={metric} fill={color} radius={[4, 4, 0, 0]} name={metric.replace(/([A-Z])/g, ' $1').trim()} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
