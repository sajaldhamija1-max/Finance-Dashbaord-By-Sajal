"use client";

import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Cell } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div style={{
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '1rem',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}>
                <p style={{ margin: '0 0 0.5rem', color: '#fff', fontWeight: 600 }}>{data.Store_Name}</p>
                <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                    <div>Revenue: <strong>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data.Sales)}</strong></div>
                    <div>EBITDA: <strong>{data.EBITDA.toFixed(0)} ({data.EBITDAPct.toFixed(1)}%)</strong></div>
                    <div>City: {data.City}</div>
                </div>
            </div>
        );
    }
    return null;
};

export default function StoreQuadrantChart({ data }) {
    if (!data || data.length === 0) return <div className="text-center text-gray-400 py-10">No data available</div>;

    // X Axis: Revenue (Sales)
    // Y Axis: EBITDA % (EBITDAPct)

    // Calculate averages for Reference Lines (Quadrants)
    const avgRevenue = data.reduce((acc, curr) => acc + curr.Sales, 0) / data.length;
    const avgEBITDA = data.reduce((acc, curr) => acc + curr.EBITDAPct, 0) / data.length;

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <ScatterChart
                    margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                        type="number"
                        dataKey="Sales"
                        name="Revenue"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickFormatter={(val) => `₹${val / 1000}k`}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        type="number"
                        dataKey="EBITDAPct"
                        name="EBITDA %"
                        stroke="#94a3b8"
                        fontSize={12}
                        unit="%"
                        tickLine={false}
                        axisLine={false}
                    />
                    <ZAxis range={[60, 400]} /> {/* Bubble size */}
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />

                    {/* Quadrant Lines */}
                    <ReferenceLine x={avgRevenue} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: "Avg Sales", position: 'insideTopRight', fill: '#94a3b8', fontSize: 10 }} />
                    <ReferenceLine y={avgEBITDA} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: "Avg Margin", position: 'insideTopRight', fill: '#94a3b8', fontSize: 10 }} />

                    <Scatter name="Stores" data={data} fill="#8884d8">
                        {data.map((entry, index) => {
                            // Color logic: 
                            // High Rev, High EBITDA: Green
                            // Low Rev, Low EBITDA: Red
                            // High Rev, Low EBITDA: Orange
                            // Low Rev, High EBITDA: Blue
                            let color = '#94a3b8';
                            if (entry.Sales > avgRevenue && entry.EBITDAPct > avgEBITDA) color = '#10b981'; // Star
                            else if (entry.Sales < avgRevenue && entry.EBITDAPct < avgEBITDA) color = '#ef4444'; // Problem
                            else if (entry.Sales > avgRevenue && entry.EBITDAPct < avgEBITDA) color = '#f59e0b'; // Cash Cow / Risk
                            else color = '#3b82f6'; // Opportunity

                            return <Cell key={`cell-${index}`} fill={color} />;
                        })}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
}
