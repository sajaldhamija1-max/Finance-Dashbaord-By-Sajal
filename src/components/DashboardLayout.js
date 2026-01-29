"use client";

import { useState } from 'react';
import { useAuth } from './AuthProvider';
import styles from '../app/page.module.css'; // Corrected import path to consolidated styles
import { LogOut, LayoutDashboard, BarChart3, PieChart, Settings, FileText, ChevronDown, ChevronLeft } from 'lucide-react';

export default function DashboardLayout({ children, slicers, onSlicerChange, availableFilters }) {
    const { signOut, user } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className={styles.container}>
            {/* Sidebar */}
            <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>

                {/* Toggle Button */}
                <button
                    className={`${styles.toggleBtn} ${isCollapsed ? styles.rotated : ''}`}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    <ChevronLeft size={16} />
                </button>

                <div className={styles.logoArea}>
                    <div className={styles.logoIcon}>
                        <BarChart3 size={22} color="#fff" />
                    </div>
                    <span className={styles.logoText}>FP&A</span>
                </div>

                <nav className={styles.navLinks}>
                    <div className={`${styles.navItem} ${styles.active}`} title="Dashboard">
                        <LayoutDashboard size={18} />
                        <span>Dashboard</span>
                    </div>
                    <div className={styles.navItem} title="Reports">
                        <FileText size={18} />
                        <span>Reports</span>
                    </div>
                    <div className={styles.navItem} title="Settings">
                        <Settings size={18} />
                        <span>Settings</span>
                    </div>
                </nav>

                <div className={styles.profileSection}>
                    {!isCollapsed && (
                        <div className={styles.userEmail}>
                            {user?.email}
                        </div>
                    )}
                    <button
                        onClick={signOut}
                        className={styles.navItem}
                        title="Sign Out"
                        style={{
                            width: '100%',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            color: '#fca5a5',
                            justifyContent: 'center',
                            marginTop: '0.5rem'
                        }}
                    >
                        <LogOut size={16} />
                        {!isCollapsed && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={styles.mainContent}>
                {/* Header with Slicers */}
                <header className={styles.header}>
                    <div className={styles.headerTitle}>
                        <h2>Financial Dashboard</h2>
                        <p>BY SAJAL DHAMIJA</p>
                    </div>

                    <div className={styles.slicers}>
                        <div className={styles.selectWrapper}>
                            <select
                                value={slicers.month}
                                onChange={(e) => onSlicerChange('month', e.target.value)}
                                className={styles.select}
                            >
                                <option value="All">All Months</option>
                                {availableFilters?.months?.map(m => (
                                    <option key={m} value={m}>{new Date(m).toLocaleString('default', { month: 'short', year: 'numeric' })}</option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.selectWrapper}>
                            <select
                                value={slicers.city}
                                onChange={(e) => onSlicerChange('city', e.target.value)}
                                className={styles.select}
                            >
                                <option value="All">All Cities</option>
                                {availableFilters?.cities?.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.selectWrapper}>
                            <select
                                value={slicers.store}
                                onChange={(e) => onSlicerChange('store', e.target.value)}
                                className={styles.select}
                            >
                                <option value="All">All Stores</option>
                                {availableFilters?.stores?.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                {children}

            </main>
        </div>
    );
}
