import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import styles from './KPICard.module.css';

export default function KPICard({ title, value, prefix = "", suffix = "", trend, trendLabel, color = "primary" }) {
    // Determine trend color and icon
    let TrendIcon = Minus;
    let trendClass = styles.neutral;

    if (trend > 0) {
        TrendIcon = ArrowUpRight;
        trendClass = styles.positive;
    } else if (trend < 0) {
        TrendIcon = ArrowDownRight;
        trendClass = styles.negative;
    }

    return (
        <div className={`${styles.card} ${styles[color]}`}>
            <div className={styles.header}>
                <h3 className={styles.title}>{title}</h3>
            </div>

            <div className={styles.body}>
                <div className={styles.valueWrapper}>
                    <span className={styles.prefix}>{prefix}</span>
                    <span className={styles.value}>{value}</span>
                    <span className={styles.suffix}>{suffix}</span>
                </div>
            </div>

            {trend !== undefined && (
                <div className={`${styles.footer} ${trendClass}`}>
                    <TrendIcon size={16} />
                    <span className={styles.trendValue}>{Math.abs(trend)}%</span>
                    <span className={styles.trendLabel}>{trendLabel || 'vs prev month'}</span>
                </div>
            )}
        </div>
    );
}
