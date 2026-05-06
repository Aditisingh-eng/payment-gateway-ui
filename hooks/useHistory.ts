// hooks/useHistory.ts

import { useEffect } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { Transaction } from '@/types';

export function useHistory() {
    const history = usePaymentStore((s) => s.history);
    const loadHistory = usePaymentStore((s) => s.loadHistory);
    const addToHistory = usePaymentStore((s) => s.addToHistory);
    const updateHistoryEntry = usePaymentStore((s) => s.updateHistoryEntry);
    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    function getById(id: string): Transaction | undefined {
        return history.find((tx) => tx.id === id);
    }

    function getByStatus(status: Transaction['status']): Transaction[] {
        return history.filter((tx) => tx.status === status);
    }

    function getStats() {
        const total = history.length;
        const successful = history.filter((tx) => tx.status === 'success').length;
        const failed = history.filter((tx) => tx.status === 'failed').length;
        const timedOut = history.filter((tx) => tx.status === 'timeout').length;
        const totalAmount = history
            .filter((tx) => tx.status === 'success')
            .reduce((sum, tx) => sum + tx.amount, 0);

        return { total, successful, failed, timedOut, totalAmount };
    }

    return {
        history,
        addToHistory,
        updateHistoryEntry,
        getById,
        getByStatus,
        getStats,
    };
}