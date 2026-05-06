// hooks/usePayment.ts

import { useCallback, useRef } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { CardFormData, PaymentPayload, Transaction } from '@/types';
import { detectCardType } from '@/utils/cardUtils';

const MAX_RETRIES = Number(process.env.NEXT_PUBLIC_MAX_RETRIES) || 3;
const TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_PAYMENT_TIMEOUT_MS) || 6000;

export function usePayment() {
    const store = usePaymentStore();
    const abortControllerRef = useRef<AbortController | null>(null);

    const submitPayment = useCallback(
        async (formData: CardFormData) => {
            // Prevent double submission
            if (store.status === 'processing') return;

            // Generate transaction ID 
            let txId = store.transactionId;
            if (!txId) {
                txId = crypto.randomUUID();
                store.setTransactionId(txId);
            }

            store.incrementAttempt();
            store.setStatus('processing');
            store.setFailureReason(null);
            //time-out
            abortControllerRef.current = new AbortController();
            const timeoutHandle = setTimeout(() => {
                abortControllerRef.current?.abort();
            }, TIMEOUT_MS);

            const cardNumber = formData.cardNumber.replace(/\s/g, '');
            const payload: PaymentPayload = {
                transactionId: txId,
                cardholderName: formData.cardholderName,
                cardNumber: cardNumber.slice(-4),   // only last 4 sent
                expiry: formData.expiry,
                amount: parseFloat(formData.amount),
                currency: formData.currency,
                attemptNumber: store.attemptCount + 1,
            };

            try {
                const response = await fetch('/api/pay', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                    signal: abortControllerRef.current.signal,
                });

                clearTimeout(timeoutHandle);

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data = await response.json();

                const tx: Transaction = {
                    id: txId,
                    amount: payload.amount,
                    currency: payload.currency,
                    status: data.success ? 'success' : 'failed',
                    timestamp: new Date().toISOString(),
                    cardholderName: payload.cardholderName,
                    last4: payload.cardNumber,
                    failureReason: data.failureReason,
                    attemptCount: store.attemptCount + 1,
                };

                store.setCurrentTransaction(tx);

                const existingEntry = store.history.find((h) => h.id === txId);
                if (data.success) {
                    store.setStatus('success');
                    if (existingEntry) {
                        store.updateHistoryEntry(tx);
                    } else {
                        store.addToHistory(tx);
                    }
                } else {
                    store.setStatus('failed');
                    store.setFailureReason(data.failureReason ?? 'Payment failed');
                    if (existingEntry) {
                        store.updateHistoryEntry(tx);
                    } else {
                        store.addToHistory(tx);
                    }
                }
            } catch (err) {
                clearTimeout(timeoutHandle);

                const isTimeout =
                    err instanceof Error &&
                    (err.name === 'AbortError' || err.message.includes('aborted'));

                const tx: Transaction = {
                    id: txId,
                    amount: parseFloat(formData.amount),
                    currency: formData.currency,
                    status: 'timeout',
                    timestamp: new Date().toISOString(),
                    cardholderName: formData.cardholderName,
                    last4: cardNumber.slice(-4),
                    failureReason: isTimeout ? 'Request timed out' : 'Network error',
                    attemptCount: store.attemptCount + 1,
                };

                store.setCurrentTransaction(tx);
                store.setStatus(isTimeout ? 'timeout' : 'failed');
                store.setFailureReason(
                    isTimeout ? 'The request took too long. Please try again.' : 'A network error occurred.'
                );

                const existing = store.history.find((h) => h.id === txId);
                if (existing) {
                    store.updateHistoryEntry(tx);
                } else {
                    store.addToHistory(tx);
                }
            }
        },
        [store]
    );

    const retry = useCallback(
        (formData: CardFormData) => {
            if (store.attemptCount >= MAX_RETRIES) return;
            submitPayment(formData);
        },
        [store.attemptCount, submitPayment]
    );

    const startNew = useCallback(() => {
        abortControllerRef.current?.abort();
        store.reset();
        // Clear transactionId 
        store.setTransactionId('');
    }, [store]);

    return {
        status: store.status,
        attemptCount: store.attemptCount,
        maxRetries: MAX_RETRIES,
        failureReason: store.failureReason,
        canRetry: store.attemptCount < MAX_RETRIES,
        submitPayment,
        retry,
        startNew,
    };
}