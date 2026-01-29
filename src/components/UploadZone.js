"use client";

import { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { parseFinancialData } from '../utils/financialDataProcessor';
import styles from './UploadZone.module.css';

export default function UploadZone({ onDataLoaded }) {
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);

    const processFile = async (file) => {
        if (!file) return;

        setIsProcessing(true);
        setError(null);

        try {
            const data = await parseFinancialData(file);
            onDataLoaded(data);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to process file');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            processFile(files[0]);
        }
    }, []);

    const handleFileSelect = (e) => {
        const files = e.target.files;
        if (files && files[0]) {
            processFile(files[0]);
        }
    };

    return (
        <div className={styles.container}>
            <div
                className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${error ? styles.error : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    id="file-upload"
                    className={styles.input}
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    disabled={isProcessing}
                />

                <label htmlFor="file-upload" className={styles.label}>
                    <div className={styles.iconWrapper}>
                        {isProcessing ? (
                            <Loader2 className={styles.spinner} size={48} />
                        ) : error ? (
                            <AlertCircle className={styles.errorIcon} size={48} />
                        ) : (
                            <Upload className={styles.uploadIcon} size={48} />
                        )}
                    </div>

                    <div className={styles.textContent}>
                        <h3 className={styles.title}>
                            {isProcessing ? 'Processing Data...' : 'Upload Financials'}
                        </h3>
                        <p className={styles.subtitle}>
                            {error ? (
                                <span className={styles.errorMessage}>{error}</span>
                            ) : (
                                "Drag & drop your Excel file here, or click to browse"
                            )}
                        </p>
                    </div>

                    {!isProcessing && !error && (
                        <div className={styles.fileTypes}>
                            <FileSpreadsheet size={16} />
                            <span>Supports .xlsx, .xls</span>
                        </div>
                    )}
                </label>
            </div>

            <div className={styles.instructions}>
                <h4>Required Format</h4>
                <ul>
                    <li>Sheet 1: <strong>1_Store_Master</strong> (Store profiles)</li>
                    <li>Sheet 2: <strong>2_Financials_Monthly</strong> (Sales, COGS, Expenses)</li>
                    <li>Sheet 3: <strong>3_Expense_Breakup</strong> (Detailed costs)</li>
                </ul>
            </div>
        </div>
    );
}
