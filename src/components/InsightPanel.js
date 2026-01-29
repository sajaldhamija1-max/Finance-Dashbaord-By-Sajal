"use client";

import { useMemo } from 'react';
import { Lightbulb, AlertTriangle, TrendingUp } from 'lucide-react';

export default function InsightPanel({ data }) {
    const insights = useMemo(() => {
        if (!data) return [];
        const { kpis, charts } = data;
        const generated = [];

        // 1. City Contribution Insight
        // "Mumbai contributes 28% of revenue but only 18% of EBITDA"
        if (charts.cityRanking && charts.cityRanking.length > 0) {
            const topCity = charts.cityRanking[0]; // Highest EBITDA city
            const totalRev = kpis.revenue;
            const totalEBITDA = kpis.ebitda;

            if (totalRev > 0 && totalEBITDA > 0) {
                const revShare = ((topCity.Sales / totalRev) * 100).toFixed(0);
                const ebitdaShare = ((topCity.EBITDA / totalEBITDA) * 100).toFixed(0);

                let sentiment = 'neutral';
                if (Number(ebitdaShare) < Number(revShare) - 5) sentiment = 'negative'; // Margin dilution
                else if (Number(ebitdaShare) > Number(revShare) + 5) sentiment = 'positive'; // Profit driver

                generated.push({
                    type: sentiment,
                    text: `${topCity.City} contributes ${revShare}% of Revenue but ${ebitdaShare}% of EBITDA. ${sentiment === 'negative' ? 'Signaling margin dilution in key market.' : ''}`
                });
            }
        }

        // 2. Margin Alerts
        if (kpis.ebitdaMargin < 10) {
            generated.push({
                type: 'critical',
                text: `Overall EBITDA Margin is low at ${kpis.ebitdaMargin.toFixed(1)}%. Inspect high COGS/Expense stores.`
            });
        }

        // 3. Expense Ratios
        if (kpis.grossMargin < 40) {
            generated.push({
                type: 'warning',
                text: `Gross Margin is tight (${kpis.grossMargin.toFixed(1)}%). Review pricing strategy or COGS leakage.`
            });
        }

        // 4. Store Quadrant Insight (Count of "Problem" stores)
        // Avg Rev & Avg EBITDA defined in chart logic, let's approximate
        if (charts.storeQuadrant && charts.storeQuadrant.length > 0) {
            const avgMargin = kpis.ebitdaMargin;
            const lowMarginStores = charts.storeQuadrant.filter(s => s.EBITDAPct < avgMargin);
            if (lowMarginStores.length > 0) {
                generated.push({
                    type: 'info',
                    text: `${lowMarginStores.length} stores are operating below the average EBITDA margin of ${avgMargin.toFixed(1)}%.`
                });
            }
        }

        return generated;
    }, [data]);

    if (insights.length === 0) return null;

    return (
        <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '1rem'
        }}>
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: '#fff' }}>
                <Lightbulb size={20} className="text-yellow-400" />
                AI-Generated Insights
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {insights.map((insight, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'start', fontSize: '0.95rem', color: '#cbd5e1' }}>
                        {insight.type === 'critical' || insight.type === 'negative' ? (
                            <AlertTriangle size={16} className="text-red-400 mt-1 shrink-0" />
                        ) : (
                            <TrendingUp size={16} className="text-emerald-400 mt-1 shrink-0" />
                        )}
                        <span>{insight.text}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
