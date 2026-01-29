"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthProvider';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../components/DashboardLayout';
import UploadZone from '../components/UploadZone';
import KPICard from '../components/KPICard';
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart';
import CityRankingChart from '../components/charts/CityRankingChart';
import StoreQuadrantChart from '../components/charts/StoreQuadrantChart';
import InsightPanel from '../components/InsightPanel';

// New Charts
import RevenueShareChart from '../components/charts/RevenueShareChart';
import OperationalMetricsChart from '../components/charts/OperationalMetricsChart';
import { MarginWalkChartFixed as MarginWalkChart } from '../components/charts/MarginWalkChart';
import { GrossMarginWalkChart } from '../components/charts/AdvancedWalkCharts';

import { processDashboardData } from '../utils/financialDataProcessor';
import styles from './page.module.css';

// Helper to format currency (INR)
const formatCurrency = (value) => {
    if (value === undefined || value === null) return '₹0';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
        notation: value > 10000000 ? 'compact' : 'standard'
    }).format(value);
};

export default function Home() {
    const [rawData, setRawData] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [filters, setFilters] = useState({
        month: 'All',
        city: 'All',
        store: 'All'
    });

    const { user, loading } = useAuth();
    const router = useRouter();

    // Protect Route
    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    // Calculate dashboard data
    useEffect(() => {
        if (rawData) {
            const data = processDashboardData(rawData, filters);
            setDashboardData(data);
        }
    }, [rawData, filters]);

    if (loading) return <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">Loading...</div>;
    if (!user) return null; // Will redirect

    const handleDataLoaded = (data) => {
        setRawData(data);
        setFilters({ month: 'All', city: 'All', store: 'All' });
    };

    const handleSlicerChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    if (!rawData) {
        return (
            <main className={styles.uploadContainer}>
                <div className={styles.hero}>
                    <h1 className={styles.heroTitle}>FP&A Intelligent Dashboard</h1>
                    <p className={styles.heroSubtitle}>Advanced Financial Planning & Analysis</p>
                </div>
                <UploadZone onDataLoaded={handleDataLoaded} />
            </main>
        );
    }

    const kpis = dashboardData?.kpis || {};
    const charts = dashboardData?.charts || {};

    return (
        <DashboardLayout
            slicers={filters}
            onSlicerChange={handleSlicerChange}
            availableFilters={rawData.filters}
        >
            {/* Row 1: Key Financials */}
            <div className={styles.kpiGrid}>
                <KPICard title="Total Revenue" value={formatCurrency(kpis.revenue)} color="primary" />
                <KPICard title="EBITDA" value={formatCurrency(kpis.ebitda)} color="success" trendLabel="Margin" trend={kpis.ebitdaMargin} />
                <KPICard title="Total Orders" value={new Intl.NumberFormat('en-IN').format(kpis.orders)} color="primary" />
                <KPICard title="Global AOV" value={formatCurrency(kpis.aov)} color="primary" />
            </div>

            <InsightPanel data={dashboardData} />

            {/* Row 2: Trends & Ranking */}
            <div className={styles.chartsGrid}>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Monthly Revenue & EBITDA Trend</h3>
                    <MonthlyTrendChart data={charts.monthlyTrend} />
                </div>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>City Profitability Ranking</h3>
                    <CityRankingChart data={charts.cityRanking} />
                </div>
            </div>

            {/* Row 3: Operational Metrics */}
            <div className={styles.chartsGrid} style={{ marginTop: '1.5rem', gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Average Order Value (by City)</h3>
                    <OperationalMetricsChart data={charts.operationalMetrics} metric="AOV" />
                </div>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Rent Per Sq.Ft (by City)</h3>
                    <OperationalMetricsChart data={charts.operationalMetrics} metric="RentPerSqFt" />
                </div>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Employee Cost / Store</h3>
                    <OperationalMetricsChart data={charts.operationalMetrics} metric="AvgEmployeeCost" />
                </div>
            </div>

            {/* Row 4: Strategic Deep Dives (Gross Margin Walk Only) */}
            <div className={styles.chartsGrid} style={{ marginTop: '1.5rem', gridTemplateColumns: '1fr' }}>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Gross Margin Walk (%) <span style={{ fontSize: '0.8em', color: '#64748b' }}>vs Prev</span></h3>
                    <GrossMarginWalkChart data={charts.grossMarginWalk} />
                </div>
            </div>

            {/* Row 5: Revenue Share & Legacy Margin Walk */}
            <div className={styles.chartsGrid} style={{ marginTop: '1.5rem' }}>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Revenue Share (City Mix)</h3>
                    <RevenueShareChart data={charts.revenueShare} />
                </div>
                <div className={`${styles.glassCard} ${styles.chartContainer}`}>
                    <h3>Cost Structure (% Sales)</h3>
                    <MarginWalkChart data={charts.marginWalk} />
                </div>
            </div>

            <div className={`${styles.glassCard} ${styles.chartContainer}`} style={{ marginTop: '1.5rem' }}>
                <h3>Store Strategy Quadrant (Rev vs EBITDA%)</h3>
                <StoreQuadrantChart data={charts.storeQuadrant} />
            </div>

        </DashboardLayout>
    );
}
