// components/CardPreview.tsx

import { CardFormData } from '@/types';
import { detectCardType, maskCardNumber } from '@/utils/cardUtils';

interface Props {
    formData: CardFormData;
}

const CARD_LOGOS: Record<string, string> = {
    visa: 'VISA',
    mastercard: 'MC',
    amex: 'AMEX',
    unknown: '',
};

export default function CardPreview({ formData }: Props) {
    const cardType = detectCardType(formData.cardNumber.replace(/\s/g, ''));
    const displayNumber = formData.cardNumber || '•••• •••• •••• ••••';
    const displayName = formData.cardholderName || 'YOUR NAME';
    const displayExpiry = formData.expiry || 'MM/YY';

    return (
        <div
            role="img"
            aria-label={`Card preview for ${displayName}`}
            style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                borderRadius: '16px',
                padding: '28px 24px',
                color: 'white',
                width: '100%',
                maxWidth: '380px',
                minHeight: '220px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                fontFamily: 'monospace',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Card type badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '32px', background: 'rgba(255,255,255,0.15)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', letterSpacing: '1px' }}>
                    {CARD_LOGOS[cardType]}
                </div>
                <div style={{ width: '40px', height: '28px', background: 'rgba(255,215,0,0.6)', borderRadius: '4px' }} aria-hidden="true" />
            </div>

            {/* Card number */}
            <div style={{ fontSize: '20px', letterSpacing: '3px', marginTop: '24px' }}>
                {displayNumber}
            </div>

            {/* Name + expiry */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={{ fontSize: '10px', opacity: 0.6, marginBottom: '4px', letterSpacing: '1px' }}>CARD HOLDER</div>
                    <div style={{ fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase' }}>
                        {displayName.slice(0, 22)}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '10px', opacity: 0.6, marginBottom: '4px', letterSpacing: '1px' }}>EXPIRES</div>
                    <div style={{ fontSize: '14px', letterSpacing: '1px' }}>{displayExpiry}</div>
                </div>
            </div>
        </div>
    );
}