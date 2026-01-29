"use client";
import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { analyzeCompany } from "@/lib/gemini";
import styles from "./page.module.css";
import { ArrowLeft, ExternalLink, ShieldCheck, TrendingUp, Wallet } from "lucide-react";

export default function Dashboard() {
    const searchParams = useSearchParams();
    const company = searchParams.get("company");
    const router = useRouter();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const fetchedRef = useRef(false);

    useEffect(() => {
        if (company && !fetchedRef.current) {
            fetchedRef.current = true;
            const fetchData = async () => {
                setLoading(true);
                const result = await analyzeCompany(company);
                setData(result);
                setLoading(false);
            };
            fetchData();
        }
    }, [company]);

    if (!company) return <div className="p-10 text-center">Please select a company.</div>;

    return (
        <div className="min-h-screen p-8 max-w-7xl mx-auto">
            <button onClick={() => router.back()} className={styles.backButton}>
                <ArrowLeft size={20} className="mr-2" /> Back to Search
            </button>

            <header className="mb-12 animate-enter">
                <h1 className={styles.headerTitle}>
                    Research Report: <span className={styles.gradientTitle}>{company}</span>
                </h1>
                <p className="text-slate-400">AI-Generated Financial & Operational Analysis</p>
            </header>

            {loading ? (
                <div className={styles.grid}>
                    {[1, 2, 3, 4].map(i => <div key={i} className="glass rounded-2xl h-64 bg-slate-800/30"></div>)}
                </div>
            ) : data ? (
                <div className={styles.grid}>

                    {/* Section 1: Operational Overview */}
                    <div className={`glass-card animate-enter ${styles.col8}`} style={{ animationDelay: '0.1s' }}>
                        <div className={styles.sectionHeader}>
                            <Wallet className="text-cyan-400" />
                            <h2 className={styles.sectionTitle}>Operational Overview</h2>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-lg">
                            {data.overview}
                        </p>
                    </div>

                    {/* Section 4: Governance (Quick View) */}
                    <div className={`glass-card animate-enter ${styles.col4}`} style={{ animationDelay: '0.2s' }}>
                        <div className={styles.sectionHeader}>
                            <ShieldCheck className="text-indigo-400" />
                            <h2 className={styles.sectionTitle}>Governance & Audit</h2>
                        </div>
                        <div className="space-y-4">
                            <div className={styles.complianceRow}>
                                <span className="text-slate-400">Auditor</span>
                                <span className="font-medium">{data.compliance.auditor}</span>
                            </div>
                            <div className={styles.complianceRow}>
                                <span className="text-slate-400">Status</span>
                                <span className="font-medium px-2 py-0.5 rounded text-sm bg-white/10">
                                    {data.compliance.status}
                                </span>
                            </div>
                            <p className="text-sm text-slate-400 mt-2 italic">
                                "{data.compliance.analysis}"
                            </p>
                        </div>
                    </div>

                    {/* Section 2: Financial Ratios */}
                    <div className={`glass-card animate-enter ${styles.col7}`} style={{ animationDelay: '0.3s' }}>
                        <div className={styles.sectionHeader}>
                            <TrendingUp className="text-teal-400" />
                            <h2 className={styles.sectionTitle}>Key Financial Ratios</h2>
                        </div>
                        <div className={styles.ratioGrid}>
                            {data.ratios.map((ratio, idx) => (
                                <div key={idx} className={styles.ratioCard}>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-slate-400 text-sm">{ratio.name}</span>
                                        <span className={`text-xs px-2 py-1 rounded-full ${ratio.status === 'Good' ? 'bg-emerald-500/10 text-emerald-400' : ratio.status === 'Fair' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                            {ratio.status}
                                        </span>
                                    </div>
                                    <div className={styles.ratioValue}>{ratio.value}</div>
                                    <div className="text-xs text-slate-500">Target: {ratio.ideal}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Section 3: News & Filings */}
                    <div className={`glass-card animate-enter ${styles.col5}`} style={{ animationDelay: '0.4s' }}>
                        <div className={styles.sectionHeader}>
                            <ExternalLink className="text-purple-400" />
                            <h2 className={styles.sectionTitle}>Latest News & Filings</h2>
                        </div>
                        <ul className="space-y-3">
                            {data.news.map((item, idx) => (
                                <li key={idx} className="group">
                                    <a href={item.url} className={styles.newsItem}>
                                        <div className="text-sm font-medium">
                                            {item.title}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1">{item.date}</div>
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 pt-4 border-t border-slate-700/50 text-center">
                            <a href="#" className="text-xs text-slate-400 hover:text-white uppercase tracking-wider">
                                View All Filings on EDGAR &rarr;
                            </a>
                        </div>
                    </div>

                </div>
            ) : (
                <div className="text-center text-red-400 glass p-8">Failed to load data. Please check API Key.</div>
            )}
        </div>
    );
}
