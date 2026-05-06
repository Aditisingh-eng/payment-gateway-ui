// app/api/pay/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { PaymentPayload, ApiResponse } from '@/types';

export async function POST(req: NextRequest): Promise<NextResponse> {
    try {
        const body: PaymentPayload = await req.json();

        if (!body.transactionId || !body.amount || !body.currency) {
            return NextResponse.json(
                { success: false, failureReason: 'Invalid request payload' },
                { status: 400 }
            );
        }

        const rand = Math.random();

        const TIMEOUT_THRESHOLD = Number(process.env.GATEWAY_TIMEOUT_THRESHOLD) || 0.15;
        const TIMEOUT_DELAY = Number(process.env.GATEWAY_TIMEOUT_DELAY_MS) || 8000;

        // Simulate timeout
        if (rand < TIMEOUT_THRESHOLD) {
            await delay(TIMEOUT_DELAY);
            return NextResponse.json<ApiResponse>({
                success: false,
                transactionId: body.transactionId,
                failureReason: 'Gateway timeout',
            });
        }

        const FAILURE_THRESHOLD = Number(process.env.GATEWAY_FAILURE_THRESHOLD) || 0.40;
        const FAILURE_DELAY = Number(process.env.GATEWAY_FAILURE_DELAY_MS) || 800;

        // Simulate failure
        if (rand < FAILURE_THRESHOLD) {
            await delay(FAILURE_DELAY);
            const reasons = [
                'Insufficient funds',
                'Card declined by issuer',
                'Transaction limit exceeded',
                'Do not honor',
            ];
            const reason = reasons[Math.floor(Math.random() * reasons.length)];
            return NextResponse.json<ApiResponse>({
                success: false,
                transactionId: body.transactionId,
                failureReason: reason,
            });
        }

        const SUCCESS_DELAY = Number(process.env.GATEWAY_SUCCESS_DELAY_MS) || 1200;

        // Simulate success
        await delay(SUCCESS_DELAY);
        return NextResponse.json<ApiResponse>({
            success: true,
            transactionId: body.transactionId,
        });
    } catch {
        return NextResponse.json(
            { success: false, failureReason: 'Internal server error' },
            { status: 500 }
        );
    }
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}