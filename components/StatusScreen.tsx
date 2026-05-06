// components/StatusScreen.tsx

import { useEffect, useRef } from 'react';
import { PaymentStatus, Transaction } from '@/types';

interface Props {
    status: PaymentStatus;
    transaction: Transaction | null;
    failureReason: string | null;
    attemptCount: number;
    maxRetries: number;
    canRetry: boolean;
    onRetry: () => void;
    onNewPayment: () => void;
}

const statusConfig = {
    processing: {
        icon: '⏳',
        title: 'Processing payment…',
        subtitle: 'Please do not close this page',
        color: '#4a90e2',
    },
    success: {
        icon: '✅',
        title: 'Payment successful!',
        subtitle: 'Your transaction was completed.',
        color: '#48bb78',
    },
    failed: {
        icon: '❌',
        title: 'Payment failed',
        subtitle: '',
        color: '#e53e3e',
    },
    timeout: {
        icon: '⏱',
        title: 'Request timed out',
        subtitle: 'The payment gateway did not respond in time.',
        color: '#ed8936',
    },
    idle: { icon: '', title: '', subtitle: '', color: '' },
};

export default function StatusScreen({
    status,
    transaction,
    failureReason,
    attemptCount,
    maxRetries,
    canRetry,
    onRetry,
    onNewPayment,
}: Props) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    // Focus heading on transition for accessibility
    useEffect(() => {
        if (status !== 'idle' && status !== 'processing') {
            headingRef.current?.focus();
        }
    }, [status]);

    if (status === 'idle') return null;

    const config = statusConfig[status];

    return (
        <div
            role="status"
            aria-live="polite"
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                padding: '40px 24px',
                textAlign: 'center',
            }}
        >
            <div style={{ fontSize: '56px' }} aria-hidden="true">{config.icon}</div>

            <h2
                ref={headingRef}
                tabIndex={-1}
                style={{ fontSize: '22px', fontWeight: 600, color: config.color, margin: 0, outline: 'none' }}
            >
                {config.title}
            </h2>

            {config.subtitle && (
                <p style={{ color: '#718096', margin: 0 }}>{config.subtitle}</p>
            )}

            {(status === 'failed' || status === 'timeout') && failureReason && (
                <p style={{ color: '#e53e3e', fontWeight: 500, margin: 0 }}>{failureReason}</p>
            )}

            {(status === 'failed' || status === 'timeout') && (
                <p style={{ color: '#a0aec0', fontSize: '13px', margin: 0 }}>
                    Attempt {attemptCount} of {maxRetries}
                </p>
            )}

            {transaction && status === 'success' && (
                <div style={{ background: '#f7fafc', borderRadius: '12px', padding: '16px', width: '100%', maxWidth: '320px', textAlign: 'left' }}>
                    <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#718096' }}>Transaction ID</p>
                    <p style={{ margin: '0 0 12px', fontSize: '12px', fontFamily: 'monospace', wordBreak: 'break-all' }}>{transaction.id}</p>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#718096' }}>Amount</p>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                        {transaction.currency === 'INR' ? '₹' : '$'} {transaction.amount.toFixed(2)} {transaction.currency}
                    </p>
                </div>
            )}

            {/* Retry button */}
            {(status === 'failed' || status === 'timeout') && canRetry && (
                <button
                    onClick={onRetry}
                    style={{
                        padding: '12px 32px',
                        borderRadius: '8px',
                        background: '#4a90e2',
                        color: 'white',
                        border: 'none',
                        fontSize: '15px',
                        fontWeight: 600,
                        cursor: 'pointer',
                    }}
                >
                    Retry payment
                </button>
            )}

            {/* Final failure */}
            {(status === 'failed' || status === 'timeout') && !canRetry && (
                <div>
                    <p style={{ color: '#e53e3e', fontWeight: 600 }}>Maximum retry attempts reached.</p>
                    <p style={{ color: '#718096', fontSize: '13px' }}>Please contact your bank or try a different card.</p>
                </div>
            )}

            {/* New payment */}
            {(status === 'success' || (!canRetry && (status === 'failed' || status === 'timeout'))) && (
                <button
                    onClick={onNewPayment}
                    style={{
                        padding: '10px 28px',
                        borderRadius: '8px',
                        background: 'transparent',
                        color: '#4a90e2',
                        border: '2px solid #4a90e2',
                        fontSize: '14px',
                        cursor: 'pointer',
                        marginTop: '8px',
                    }}
                >
                    New payment
                </button>
            )}
        </div>
    );
}