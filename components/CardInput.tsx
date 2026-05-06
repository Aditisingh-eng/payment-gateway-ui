// components/CardInput.tsx

import { ChangeEvent, FocusEvent } from 'react';
import { CardFormData, FormErrors, Currency } from '@/types';
import { detectCardType, formatCardNumber, getMaxCardLength } from '@/utils/cardUtils';

interface Props {
    formData: CardFormData;
    errors: FormErrors;
    touched: Partial<Record<keyof CardFormData, boolean>>;
    onChange: (field: keyof CardFormData, value: string) => void;
    onBlur: (field: keyof CardFormData) => void;
    isSubmitting: boolean;
}

export default function CardInput({ formData, errors, touched, onChange, onBlur, isSubmitting }: Props) {
    const cardType = detectCardType(formData.cardNumber.replace(/\s/g, ''));

    function handleCardNumberChange(e: ChangeEvent<HTMLInputElement>) {
        const raw = e.target.value.replace(/\D/g, '');
        const maxLen = getMaxCardLength(cardType);
        const trimmed = raw.slice(0, maxLen);
        const formatted = formatCardNumber(trimmed, cardType);
        onChange('cardNumber', formatted);
    }

    function handleExpiryChange(e: ChangeEvent<HTMLInputElement>) {
        const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
        const formatted = raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw;
        onChange('expiry', formatted);
    }

    function handleBlur(field: keyof CardFormData) {
        return (_e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => onBlur(field);
    }

    const inputStyle = (field: keyof CardFormData): React.CSSProperties => ({
        width: '100%',
        boxSizing: 'border-box',
        padding: '10px 12px',
        borderRadius: '8px',
        border: `1.5px solid ${touched[field] && errors[field] ? '#e53e3e' : '#e2e8f0'}`,
        fontSize: '14px',
        outline: 'none',
        background: 'white',
        transition: 'border-color 0.2s',
        fontFamily: 'inherit',
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Cardholder name */}
            <div>
                <label htmlFor="cardholderName" style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#4a5568' }}>
                    Cardholder name
                </label>
                <input
                    id="cardholderName"
                    type="text"
                    autoComplete="cc-name"
                    placeholder="John Smith"
                    value={formData.cardholderName}
                    disabled={isSubmitting}
                    style={inputStyle('cardholderName')}
                    aria-describedby={errors.cardholderName ? 'err-name' : undefined}
                    aria-invalid={!!(touched.cardholderName && errors.cardholderName)}
                    onChange={(e) => onChange('cardholderName', e.target.value)}
                    onBlur={handleBlur('cardholderName')}
                />
                {touched.cardholderName && errors.cardholderName && (
                    <p id="err-name" role="alert" style={{ color: '#e53e3e', fontSize: '12px', marginTop: '4px' }}>
                        {errors.cardholderName}
                    </p>
                )}
            </div>

            {/* Card number */}
            <div>
                <label htmlFor="cardNumber" style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#4a5568' }}>
                    Card number {cardType !== 'unknown' && <span style={{ color: '#718096' }}>({cardType.toUpperCase()})</span>}
                </label>
                <input
                    id="cardNumber"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={formData.cardNumber}
                    disabled={isSubmitting}
                    style={inputStyle('cardNumber')}
                    aria-describedby={errors.cardNumber ? 'err-number' : undefined}
                    aria-invalid={!!(touched.cardNumber && errors.cardNumber)}
                    onChange={handleCardNumberChange}
                    onBlur={handleBlur('cardNumber')}
                />
                {touched.cardNumber && errors.cardNumber && (
                    <p id="err-number" role="alert" style={{ color: '#e53e3e', fontSize: '12px', marginTop: '4px' }}>
                        {errors.cardNumber}
                    </p>
                )}
            </div>

            {/* Expiry + CVV row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
                <div style={{ minWidth: 0 }}>
                    <label htmlFor="expiry" style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#4a5568' }}>
                        Expiry date
                    </label>
                    <input
                        id="expiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        value={formData.expiry}
                        maxLength={5}
                        disabled={isSubmitting}
                        style={inputStyle('expiry')}
                        aria-describedby={errors.expiry ? 'err-expiry' : undefined}
                        aria-invalid={!!(touched.expiry && errors.expiry)}
                        onChange={handleExpiryChange}
                        onBlur={handleBlur('expiry')}
                    />
                    {touched.expiry && errors.expiry && (
                        <p id="err-expiry" role="alert" style={{ color: '#e53e3e', fontSize: '12px', margin: '4px 0 0' }}>
                            {errors.expiry}
                        </p>
                    )}
                </div>

                <div style={{ minWidth: 0 }}>
                    <label htmlFor="cvv" style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#4a5568' }}>
                        CVV
                    </label>
                    <input
                        id="cvv"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="•••"
                        value={formData.cvv}
                        maxLength={cardType === 'amex' ? 4 : 3}
                        disabled={isSubmitting}
                        style={inputStyle('cvv')}
                        aria-describedby={errors.cvv ? 'err-cvv' : undefined}
                        aria-invalid={!!(touched.cvv && errors.cvv)}
                        onChange={(e) => onChange('cvv', e.target.value.replace(/\D/g, ''))}
                        onBlur={handleBlur('cvv')}
                    />
                    {touched.cvv && errors.cvv && (
                        <p id="err-cvv" role="alert" style={{ color: '#e53e3e', fontSize: '12px', margin: '4px 0 0' }}>
                            {errors.cvv}
                        </p>
                    )}
                </div>
            </div>

            {/* Amount + currency row */}
            <div>
                <label htmlFor="amount" style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#4a5568' }}>
                    Amount
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                        id="currency"
                        value={formData.currency}
                        disabled={isSubmitting}
                        aria-label="Currency"
                        style={{ padding: '10px 8px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '15px', background: 'white', cursor: 'pointer' }}
                        onChange={(e) => onChange('currency', e.target.value as Currency)}
                    >
                        <option value="INR">₹ INR</option>
                        <option value="USD">$ USD</option>
                    </select>
                    <input
                        id="amount"
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={formData.amount}
                        disabled={isSubmitting}
                        style={{ ...inputStyle('amount'), flex: 1 }}
                        aria-describedby={errors.amount ? 'err-amount' : undefined}
                        aria-invalid={!!(touched.amount && errors.amount)}
                        onChange={(e) => onChange('amount', e.target.value)}
                        onBlur={handleBlur('amount')}
                    />
                </div>
                {touched.amount && errors.amount && (
                    <p id="err-amount" role="alert" style={{ color: '#e53e3e', fontSize: '12px', marginTop: '4px' }}>
                        {errors.amount}
                    </p>
                )}
            </div>
        </div>
    );
}