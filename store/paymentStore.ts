// store/paymentStore.ts

import { create } from 'zustand';
import { PaymentState, PaymentStatus, Transaction } from '@/types';

const HISTORY_KEY = process.env.NEXT_PUBLIC_HISTORY_STORAGE_KEY || 'payment_history';

function loadHistory(): Transaction[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as Transaction[];
        // Deduplicate to fix any existing duplicate keys in localStorage
        const unique = Array.from(new Map(parsed.map((tx) => [tx.id, tx])).values());
        return unique;
    } catch {
        return [];
    }
}

function saveHistory(history: Transaction[]): void {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
        // localStorage unavailable — silently fail
    }
}

interface PaymentStore extends PaymentState {
    setStatus: (status: PaymentStatus) => void;
    setTransactionId: (id: string) => void;
    incrementAttempt: () => void;
    resetAttempts: () => void;
    setFailureReason: (reason: string | null) => void;
    setCurrentTransaction: (tx: Transaction | null) => void;
    addToHistory: (tx: Transaction) => void;
    updateHistoryEntry: (tx: Transaction) => void;
    reset: () => void;
    loadHistory: () => void;
}

const initialState: PaymentState = {
    status: 'idle',
    transactionId: null,
    attemptCount: 0,
    failureReason: null,
    currentTransaction: null,
    history: [],
};

export const usePaymentStore = create<PaymentStore>((set, get) => ({
    ...initialState,

    setStatus: (status) => set({ status }),

    setTransactionId: (transactionId) => set({ transactionId }),

    incrementAttempt: () =>
        set((state) => ({ attemptCount: state.attemptCount + 1 })),

    resetAttempts: () => set({ attemptCount: 0 }),

    setFailureReason: (failureReason) => set({ failureReason }),

    setCurrentTransaction: (currentTransaction) => set({ currentTransaction }),

    addToHistory: (tx) => {
        const updated = [tx, ...get().history];
        saveHistory(updated);
        set({ history: updated });
    },

    updateHistoryEntry: (tx) => {
        const updated = get().history.map((h) => (h.id === tx.id ? tx : h));
        saveHistory(updated);
        set({ history: updated });
    },

    reset: () => set({ ...initialState, history: get().history }),

    loadHistory: () => set({ history: loadHistory() }),
}));