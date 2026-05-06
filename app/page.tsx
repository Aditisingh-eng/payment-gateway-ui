// app/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import CardInput from '@/components/CardInput';
import CardPreview from '@/components/CardPreview';
import StatusScreen from '@/components/StatusScreen';
import TransactionHistory from '@/components/TransactionHistory';
import { usePayment } from '@/hooks/usePayment';
import { usePaymentStore } from '@/store/paymentStore';
import { CardFormData, FormErrors } from '@/types';
import { validateForm, isFormValid } from '@/utils/validators';

const INITIAL_FORM: CardFormData = {
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    amount: '',
    currency: 'INR',
};

export default function HomePage() {
    const [formData, setFormData] = useState<CardFormData>(INITIAL_FORM);
    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Partial<Record<keyof CardFormData, boolean>>>({});

    const { status, attemptCount, maxRetries, failureReason, canRetry, submitPayment, retry, startNew } = usePayment();
    const currentTransaction = usePaymentStore((s) => s.currentTransaction);
    const loadHistory = usePaymentStore((s) => s.loadHistory);

    // Load history from localStorage on mount
    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    // Re-validate whenever form changes
    useEffect(() => {
        const newErrors = validateForm(formData);
        setErrors(newErrors);
    }, [formData]);

    const handleChange = useCallback((field: keyof CardFormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleBlur = useCallback((field: keyof CardFormData) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    }, []);

    const handleSubmit = useCallback(() => {
        const allTouched = Object.keys(INITIAL_FORM).reduce(
            (acc, k) => ({ ...acc, [k]: true }),
            {} as Record<keyof CardFormData, boolean>
        );
        setTouched(allTouched);

        const currentErrors = validateForm(formData);
        if (!isFormValid(currentErrors)) return;
        submitPayment(formData);
    }, [formData, submitPayment]);

    const handleRetry = useCallback(() => {
        retry(formData);
    }, [formData, retry]);

    const handleNewPayment = useCallback(() => {
        setFormData(INITIAL_FORM);
        setTouched({});
        setErrors({});
        startNew();
    }, [startNew]);

    const formValid = isFormValid(errors);
    const isProcessing = status === 'processing';
    const showForm = status === 'idle';
    const showStatus = status !== 'idle';

    return (
        <main style={{ minHeight: '100vh', background: '#f0f4f8', padding: '24px 16px' }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#2d3748', marginBottom: '32px', textAlign: 'center' }}>
                    Payment Gateway
                </h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>

                    {/* Left: Form / Status */}
                    <div style={{ background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                        {showForm && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'center', overflow: 'hidden', marginBottom: '24px' }}>
                                    <CardPreview formData={formData} />
                                </div>

                                <CardInput
                                    formData={formData}
                                    errors={errors}
                                    touched={touched}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isSubmitting={isProcessing}
                                />
                                <button
                                    onClick={handleSubmit}
                                    disabled={!formValid || isProcessing}
                                    style={{
                                        marginTop: '20px',
                                        width: '100%',
                                        padding: '14px',
                                        borderRadius: '10px',
                                        background: formValid ? '#4a90e2' : '#bee3f8',
                                        color: 'white',
                                        border: 'none',
                                        fontSize: '16px',
                                        fontWeight: 700,
                                        cursor: formValid ? 'pointer' : 'not-allowed',
                                        transition: 'background 0.2s',
                                    }}
                                    aria-disabled={!formValid}
                                >
                                    Pay {formData.amount && `${formData.currency === 'INR' ? '₹' : '$'}${formData.amount}`}
                                </button>
                            </>
                        )}

                        {showStatus && (
                            <StatusScreen
                                status={status}
                                transaction={currentTransaction}
                                failureReason={failureReason}
                                attemptCount={attemptCount}
                                maxRetries={maxRetries}
                                canRetry={canRetry}
                                onRetry={handleRetry}
                                onNewPayment={handleNewPayment}
                            />
                        )}
                    </div>

                    {/* Right: Transaction history */}
                    <div style={{ background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                        <TransactionHistory />
                    </div>
                </div>
            </div>
        </main>
    );
}