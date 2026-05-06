// utils/cardUtils.ts

import { CardType } from '@/types';

export function detectCardType(cardNumber: string): CardType {
    const clean = cardNumber.replace(/\s/g, '');
    if (/^4/.test(clean)) return 'visa';
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'mastercard';
    if (/^3[47]/.test(clean)) return 'amex';
    return 'unknown';
}

export function formatCardNumber(value: string, cardType: CardType): string {
    const clean = value.replace(/\D/g, '');
    // Amex: 4-6-5 format
    if (cardType === 'amex') {
        const parts = [clean.slice(0, 4), clean.slice(4, 10), clean.slice(10, 15)];
        return parts.filter(Boolean).join(' ');
    }
    // All others: 4-4-4-4
    const parts = clean.match(/.{1,4}/g) ?? [];
    return parts.join(' ');
}

export function getMaxCardLength(cardType: CardType): number {
    return cardType === 'amex' ? 15 : 16;
}

export function getCvvLength(cardType: CardType): number {
    return cardType === 'amex' ? 4 : 3;
}

export function maskCardNumber(cardNumber: string): string {
    const clean = cardNumber.replace(/\s/g, '');
    const last4 = clean.slice(-4);
    const masked = clean.slice(0, -4).replace(/\d/g, '•');
    return (masked + last4).replace(/.{4}/g, '$& ').trim();
}