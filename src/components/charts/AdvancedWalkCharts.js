"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ReferenceLine, LabelList } from 'recharts';

// Shared colors
const posColor = '#10b981';
const negColor = '#ef4444';
const baseColor = '#3b82f6';

const CustomTooltip = ({ active, payload, label, unit = '' }) => {
    if (active && payload && payload.length) {
        // payload[0].value is the 'range' array because dataKey='range'
        // We need the actual delta value stored in the data object
        const val = payload[0].payload.value;
        // Waterfall logic: we care about the magnitude (delta), which is often stored in 'value' or calculated.
        // Our data structure has 'value' as the delta.
        return (
            <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid #334155', padding: '0.75rem', borderRadius: '6px' }}>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.25rem' }}>{label}</p>
                <div style={{ color: '#fff', fontWeight: 'bold' }}>
                    {val > 0 ? '+' : ''}{unit === '%' ? val.toFixed(2) + '%' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val)}
                </div>
            </div>
        );
    }
    return null;
};

export function GrossMarginWalkChart({ data }) {
    if (!data || data.length === 0) return <div className="text-center text-gray-500 py-10">No data for previous period comparison</div>;

    // Data: { name, start, end, value, isTotal }
    // Recharts Range Bar takes [min, max]
    // We construct distinct dataset
    const processed = data.map(d => ({
        ...d,
        range: [d.start, d.end],
        fill: d.isTotal ? baseColor : (d.value >= 0 ? posColor : negColor)
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={processed} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip content={<CustomTooltip unit="%" />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <ReferenceLine y={0} stroke="#475569" />
                <Bar dataKey="range" radius={[4, 4, 4, 4]}>
                    {processed.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                    ))}
                    <LabelList dataKey="value" position="top" formatter={(v) => v.toFixed(1) + '%'} style={{ fill: '#cbd5e1', fontSize: '0.75rem' }} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

export function EbitdaWalkChart({ data }) {
    if (!data || data.length === 0) return <div className="text-center text-gray-500 py-10">No data for previous period comparison</div>;

    const processed = data.map(d => ({
        ...d,
        range: [d.start, d.end],
        fill: d.isTotal ? baseColor : (d.value >= 0 ? posColor : negColor)
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={processed} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <ReferenceLine y={0} stroke="#475569" />
                <Bar dataKey="range" radius={[4, 4, 4, 4]}>
                    {processed.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                    ))}
                    <LabelList
                        dataKey="value"
                        position="top"
                        formatter={(v) => (Math.abs(v) > 1000 ? (v / 1000).toFixed(0) + 'k' : v.toFixed(0))}
                        style={{ fill: '#cbd5e1', fontSize: '0.75rem' }}
                    />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}
