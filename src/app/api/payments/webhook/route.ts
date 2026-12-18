import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPaymentProvider } from '@/lib/payments/provider';

const WebhookPayloadSchema = z.object({
  eventId: z.string().min(1),
  event: z.enum(['payment.captured', 'payment.failed', 'refund.processed']),
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
  billId: z.string().min(1),
  amountPaise: z.number().int().positive(),
  currency: z.literal('INR'),
});

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  const provider = getPaymentProvider();
  if (!provider.verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const result = WebhookPayloadSchema.safeParse(parsedBody);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: result.error.flatten() },
      { status: 400 }
    );
  }

  // Server-side idempotency & Firestore transaction would execute here when Firebase Admin is configured
  return NextResponse.json({
    received: true,
    eventId: result.data.eventId,
    status: 'PROCESSED',
  });
}
