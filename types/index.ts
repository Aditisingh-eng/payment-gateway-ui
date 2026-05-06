// types/index.ts

export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type Currency = 'INR' | 'USD';

export interface CardFormData {
    cardholderName: string;
    cardNumber: string;
    expiry: string;
    cvv: string;
    amount: string;
    currency: Currency;
}

export type FormErrors = Partial<Record<keyof CardFormData, string>>;

export interface PaymentPayload {
    transactionId: string;
    cardholderName: string;
    cardNumber: string;        // last 4 digits only
    expiry: string;
    amount: number;
    currency: Currency;
    attemptNumber: number;
}

export interface Transaction {
    id: string;
    amount: number;
    currency: Currency;
    status: 'success' | 'failed' | 'timeout';
    timestamp: string;
    cardholderName: string;
    last4: string;
    failureReason?: string;
    attemptCount: number;
}

export interface PaymentState {
    status: PaymentStatus;
    transactionId: string | null;
    attemptCount: number;
    failureReason: string | null;
    currentTransaction: Transaction | null;
    history: Transaction[];
}

export interface ApiResponse {
    success: boolean;
    transactionId: string;
    failureReason?: string;
}