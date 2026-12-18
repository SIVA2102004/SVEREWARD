import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import QRCode from 'qrcode';
import { getPaymentProvider } from '@/lib/payments/provider';

const CreateQrSchema = z.object({
  billId: z.string().min(1),
  invoiceNumber: z.string().min(1),
  amountPaise: z.number().int().positive(),
  customerMobile: z.string().optional().default(''),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = CreateQrSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const provider = getPaymentProvider();
  const qrResponse = await provider.createDynamicUpiQr(parsed.data);
  const qrDataUrl = await QRCode.toDataURL(qrResponse.qrString, {
    width: 280,
    margin: 2,
    color: {
      dark: '#0A192F',
      light: '#FFFFFF',
    },
  });

  return NextResponse.json({
    ...qrResponse,
    qrDataUrl,
  });
}
