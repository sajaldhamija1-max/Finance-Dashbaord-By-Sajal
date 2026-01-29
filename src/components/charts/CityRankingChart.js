"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell, ComposedChart, Line } from 'recharts';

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
                        {pld.name}: {pld.name.includes('%') ? `${pld.value.toFixed(1)}%` : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(pld.value)}
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default function CityRankingChart({ data }) {
    if (!data || data.length === 0) return <div className="text-center text-gray-400 py-10">No data available</div>;

    // Take top 10 cities if too many
    const chartData = data.slice(0, 10);

    return (
        <div style={{ width: '100%', height: 300 }}>
            {/* Composed Chart to show Margin % as line and EBITDA as Bar */}
            <ResponsiveContainer>
                <ComposedChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 10, right: 30, left: 40, bottom: 0 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis
                        dataKey="City"
                        type="category"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={80}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />

                    <Bar dataKey="EBITDA" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} name="EBITDA ₹">
                        {
                            chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.EBITDA >= 0 ? '#8b5cf6' : '#ef4444'} />
                            ))
                        }
                    </Bar>
                    {/* Margin Line not ideal in vertical layout, sticking to Bar for simplicity and clarity */}
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}
