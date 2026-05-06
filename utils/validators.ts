// utils/validators.ts

import { CardFormData, FormErrors, CardType } from '@/types';
import { getCvvLength, detectCardType, getMaxCardLength } from './cardUtils';

export function validateCardholderName(value: string): string | undefined {
    if (!value.trim()) return 'Cardholder name is required';
    if (value.trim().length < 2) return 'Name must be at least 2 characters';
    if (!/^[a-zA-Z\s'-]+$/.test(value)) return 'Name can only contain letters, spaces, hyphens, and apostrophes';
    return undefined;
}

export function validateCardNumber(value: string): string | undefined {
    const clean = value.replace(/\s/g, '');
    if (!clean) return 'Card number is required';
    if (!/^\d+$/.test(clean)) return 'Card number must contain only digits';
    const cardType = detectCardType(clean);
    const maxLen = getMaxCardLength(cardType);
    if (clean.length !== maxLen) return `Card number must be ${maxLen} digits`;
    if (!luhnCheck(clean)) return 'Invalid card number';
    return undefined;
}

export function validateExpiry(value: string): string | undefined {
    if (!value) return 'Expiry date is required';
    if (!/^\d{2}\/\d{2}$/.test(value)) return 'Expiry must be in MM/YY format';
    const [mm, yy] = value.split('/').map(Number);
    if (mm < 1 || mm > 12) return 'Invalid month';
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
        return 'Card has expired';
    }
    return undefined;
}

export function validateCvv(value: string, cardType: CardType): string | undefined {
    if (!value) return 'CVV is required';
    const length = getCvvLength(cardType);
    if (!/^\d+$/.test(value)) return 'CVV must contain only digits';
    if (value.length !== length) return `CVV must be ${length} digits for ${cardType === 'amex' ? 'Amex' : 'this card'}`;
    return undefined;
}

export function validateAmount(value: string): string | undefined {
    if (!value) return 'Amount is required';
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return 'Amount must be greater than 0';
    const MAX_AMOUNT = Number(process.env.NEXT_PUBLIC_MAX_PAYMENT_AMOUNT) || 1000000;
    if (num > MAX_AMOUNT) return `Amount exceeds maximum limit of ${MAX_AMOUNT}`;
    if (!/^\d+(\.\d{0,2})?$/.test(value)) return 'Amount can have at most 2 decimal places';
    return undefined;
}

export function validateForm(form: CardFormData): FormErrors {
    const cardType = detectCardType(form.cardNumber.replace(/\s/g, ''));
    return {
        cardholderName: validateCardholderName(form.cardholderName),
        cardNumber: validateCardNumber(form.cardNumber),
        expiry: validateExpiry(form.expiry),
        cvv: validateCvv(form.cvv, cardType),
        amount: validateAmount(form.amount),
    };
}

export function isFormValid(errors: FormErrors): boolean {
    return Object.values(errors).every((e) => e === undefined);
}

// Luhn algorithm for card number validation
function luhnCheck(cardNumber: string): boolean {
    let sum = 0;
    let shouldDouble = false;
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i], 10);
        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
}