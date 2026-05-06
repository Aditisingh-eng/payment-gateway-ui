// components/TransactionHistory.tsx

'use client';

import { useState } from 'react';
import { useHistory } from '@/hooks/useHistory';
import { Transaction } from '@/types';

const STATUS_COLOR: Record<Transaction['status'], string> = {
    success: '#48bb78',
    failed: '#e53e3e',
    timeout: '#ed8936',
};

const STATUS_LABEL: Record<Transaction['status'], string> = {
    success: 'Success',
    failed: 'Failed',
    timeout: 'Timeout',
};

const STATUS_BG: Record<Transaction['status'], string> = {
    success: '#f0fff4',
    failed: '#fff5f5',
    timeout: '#fffaf0',
};

interface StatPillProps {
    label: string;
    value: number | string;
    color: string;
}

function StatPill({ label, value, color }: StatPillProps) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '10px 16px',
            borderRadius: '10px',
            background: '#f7fafc',
            minWidth: '64px',
            flex: 1,
        }}>
            <span style={{ fontSize: '18px', fontWeight: 700, color }}>{value}</span>
            <span style={{ fontSize: '11px', color: '#a0aec0', marginTop: '2px' }}>{label}</span>
        </div>
    );
}

interface RowProps {
    tx: Transaction;
    onClick: (tx: Transaction) => void;
}

function TransactionRow({ tx, onClick }: RowProps) {
    return (
        <button
            onClick={() => onClick(tx)}
            aria-label={`Transaction ${tx.id.slice(0, 8)}, ${STATUS_LABEL[tx.status]}, ${tx.currency === 'INR' ? '₹' : '$'}${tx.amount.toFixed(2)}`}
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                background: STATUS_BG[tx.status],
                border: `1px solid ${STATUS_COLOR[tx.status]}22`,
                borderLeft: `3px solid ${STATUS_COLOR[tx.status]}`,
                borderRadius: '10px',
                cursor: 'pointer',
                textAlign: 'left',
                width: '100%',
                transition: 'opacity 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#718096' }}>
                    {tx.id.slice(0, 8)}…
                </span>
                <span style={{ fontSize: '11px', color: '#a0aec0' }}>
                    {new Date(tx.timestamp).toLocaleString()}
                </span>
                {tx.failureReason && (
                    <span style={{ fontSize: '11px', color: STATUS_COLOR[tx.status] }}>
                        {tx.failureReason}
                    </span>
                )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '14px', color: '#2d3748' }}>
                    {tx.currency === 'INR' ? '₹' : '$'}{tx.amount.toFixed(2)}
                </span>
                <span style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: STATUS_COLOR[tx.status],
                    background: `${STATUS_COLOR[tx.status]}18`,
                    padding: '2px 8px',
                    borderRadius: '20px',
                }}>
                    {STATUS_LABEL[tx.status]}
                </span>
                {tx.attemptCount > 1 && (
                    <span style={{ fontSize: '10px', color: '#a0aec0' }}>
                        {tx.attemptCount} attempts
                    </span>
                )}
            </div>
        </button>
    );
}

interface DetailProps {
    tx: Transaction;
    onBack: () => void;
}

interface DetailRowProps {
    label: string;
    value: React.ReactNode;
    mono?: boolean;
}

function DetailRow({ label, value, mono }: DetailRowProps) {
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '120px 1fr',
            gap: '8px',
            padding: '10px 0',
            borderBottom: '1px solid #f0f4f8',
        }}>
            <span style={{ fontSize: '12px', color: '#a0aec0', paddingTop: '1px' }}>{label}</span>
            <span style={{
                fontSize: mono ? '11px' : '13px',
                fontFamily: mono ? 'monospace' : 'inherit',
                color: '#2d3748',
                wordBreak: 'break-all',
            }}>
                {value}
            </span>
        </div>
    );
}

function DetailView({ tx, onBack }: DetailProps) {
    return (
        <div>
            <button
                onClick={onBack}
                aria-label="Back to transaction list"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'none',
                    border: 'none',
                    color: '#4a90e2',
                    cursor: 'pointer',
                    fontSize: '13px',
                    padding: '0 0 16px',
                    fontWeight: 500,
                }}
            >
                ← Back
            </button>

            {/* Status banner */}
            <div style={{
                background: STATUS_BG[tx.status],
                border: `1px solid ${STATUS_COLOR[tx.status]}33`,
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <div style={{ fontSize: '13px', color: '#718096', marginBottom: '4px' }}>Amount</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#2d3748' }}>
                        {tx.currency === 'INR' ? '₹' : '$'}{tx.amount.toFixed(2)}{' '}
                        <span style={{ fontSize: '14px', fontWeight: 400, color: '#718096' }}>{tx.currency}</span>
                    </div>
                </div>
                <div style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    background: `${STATUS_COLOR[tx.status]}18`,
                    color: STATUS_COLOR[tx.status],
                    fontWeight: 700,
                    fontSize: '13px',
                }}>
                    {STATUS_LABEL[tx.status]}
                </div>
            </div>

            {/* Detail rows */}
            <div>
                <DetailRow label="Transaction ID" value={tx.id} mono />
                <DetailRow label="Cardholder" value={tx.cardholderName} />
                <DetailRow label="Card" value={`•••• •••• •••• ${tx.last4}`} mono />
                <DetailRow label="Date & time" value={new Date(tx.timestamp).toLocaleString()} />
                <DetailRow label="Attempts" value={`${tx.attemptCount} of 3`} />
                {tx.failureReason && (
                    <DetailRow
                        label="Reason"
                        value={<span style={{ color: STATUS_COLOR[tx.status] }}>{tx.failureReason}</span>}
                    />
                )}
            </div>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

type FilterStatus = 'all' | Transaction['status'];

export default function TransactionHistory() {
    const { history, getStats } = useHistory();
    const [selected, setSelected] = useState<Transaction | null>(null);
    const [filter, setFilter] = useState<FilterStatus>('all');

    if (history.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#a0aec0' }}>
                <div style={{ fontSize: '36px', marginBottom: '12px' }}>🧾</div>
                <p style={{ margin: 0, fontSize: '14px' }}>No transactions yet</p>
            </div>
        );
    }

    if (selected) {
        return <DetailView tx={selected} onBack={() => setSelected(null)} />;
    }

    const stats = getStats();
    const filtered = filter === 'all' ? history : history.filter((tx) => tx.status === filter);

    const filters: { key: FilterStatus; label: string; count: number }[] = [
        { key: 'all', label: 'All', count: stats.total },
        { key: 'success', label: 'Success', count: stats.successful },
        { key: 'failed', label: 'Failed', count: stats.failed },
        { key: 'timeout', label: 'Timeout', count: stats.timedOut },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#2d3748' }}>
                Transaction history
            </h3>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: '8px' }}>
                <StatPill label="Total" value={stats.total} color="#2d3748" />
                <StatPill label="Success" value={stats.successful} color="#48bb78" />
                <StatPill label="Failed" value={stats.failed} color="#e53e3e" />
                <StatPill label="Timeout" value={stats.timedOut} color="#ed8936" />
            </div>

            {/* Filter tabs */}
            <div
                role="tablist"
                aria-label="Filter transactions by status"
                style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}
            >
                {filters.map(({ key, label, count }) => (
                    <button
                        key={key}
                        role="tab"
                        aria-selected={filter === key}
                        onClick={() => setFilter(key)}
                        style={{
                            padding: '5px 12px',
                            borderRadius: '20px',
                            border: `1.5px solid ${filter === key ? '#4a90e2' : '#e2e8f0'}`,
                            background: filter === key ? '#ebf5ff' : 'transparent',
                            color: filter === key ? '#4a90e2' : '#718096',
                            fontSize: '12px',
                            fontWeight: filter === key ? 600 : 400,
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                    >
                        {label} ({count})
                    </button>
                ))}
            </div>

            {/* List */}
            <div
                role="list"
                aria-label="Transaction list"
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
                {filtered.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#a0aec0', fontSize: '13px', padding: '24px 0', margin: 0 }}>
                        No {filter} transactions
                    </p>
                ) : (
                    filtered.map((tx) => (
                        <div role="listitem" key={tx.id}>
                            <TransactionRow tx={tx} onClick={setSelected} />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}