import crypto from 'crypto';

export interface CreateQrRequest {
  billId: string;
  invoiceNumber: string;
  amountPaise: number;
  customerMobile: string;
  expiresInSeconds?: number;
}

export interface CreateQrResponse {
  provider: 'razorpay' | 'phonepe_business' | 'sandbox';
  orderId: string;
  qrCodeId: string;
  qrString: string;
  amountPaise: number;
  currency: 'INR';
  expiresAt: string;
  isSandbox: boolean;
}

export interface PaymentProvider {
  createDynamicUpiQr(req: CreateQrRequest): Promise<CreateQrResponse>;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}

export class SandboxPaymentProvider implements PaymentProvider {
  async createDynamicUpiQr(req: CreateQrRequest): Promise<CreateQrResponse> {
    if (req.amountPaise <= 0) {
      throw new Error('Payment amount must be greater than 0 paise');
    }
    const orderId = `sandbox_ord_${crypto.randomUUID().slice(0, 8)}`;
    const qrCodeId = `sandbox_qr_${crypto.randomUUID().slice(0, 8)}`;
    const amountInr = (req.amountPaise / 100).toFixed(2);
    const qrString = `upi://pay?pa=sandbox@sve&pn=SRI%20VASAVI%20ENTERPRISE&am=${amountInr}&cu=INR&tr=${req.invoiceNumber}`;
    const expiresAt = new Date(Date.now() + (req.expiresInSeconds ?? 600) * 1000).toISOString();

    return {
      provider: 'sandbox',
      orderId,
      qrCodeId,
      qrString,
      amountPaise: req.amountPaise,
      currency: 'INR',
      expiresAt,
      isSandbox: true,
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'sandbox_webhook_secret';
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    if (signature.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  }
}

export class PhonePeBusinessQrProvider implements PaymentProvider {
  private readonly vpa: string;
  private readonly merchantName: string;

  constructor(vpa: string, merchantName = 'SRI VASAVI ENTERPRISE') {
    this.vpa = vpa;
    this.merchantName = merchantName;
  }

  async createDynamicUpiQr(req: CreateQrRequest): Promise<CreateQrResponse> {
    if (req.amountPaise <= 0) {
      throw new Error('Payment amount must be greater than 0 paise');
    }
    const orderId = `pp_ord_${crypto.randomUUID().slice(0, 8)}`;
    const qrCodeId = `pp_qr_${crypto.randomUUID().slice(0, 8)}`;
    const amountInr = (req.amountPaise / 100).toFixed(2);
    const params = new URLSearchParams({
      pa: this.vpa,
      pn: this.merchantName,
      am: amountInr,
      cu: 'INR',
      tr: req.invoiceNumber,
      tn: `SVE Rewards ${req.invoiceNumber}`,
    });
    const qrString = `upi://pay?${params.toString()}`;
    const expiresAt = new Date(Date.now() + (req.expiresInSeconds ?? 600) * 1000).toISOString();

    return {
      provider: 'phonepe_business',
      orderId,
      qrCodeId,
      qrString,
      amountPaise: req.amountPaise,
      currency: 'INR',
      expiresAt,
      isSandbox: false,
    };
  }

  verifyWebhookSignature(): boolean {
    // Standard PhonePe Business merchant QR does not send automated webhooks;
    // verification is performed via PhonePe Business app / Soundbox confirmation.
    return false;
  }
}

export function getPaymentProvider(): PaymentProvider {
  const mode = process.env.PAYMENT_PROVIDER_MODE;
  const vpa = process.env.MERCHANT_UPI_VPA;
  if (mode === 'phonepe_business' && vpa) {
    return new PhonePeBusinessQrProvider(vpa);
  }
  if (mode === 'razorpay' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return new SandboxPaymentProvider();
  }
  return new SandboxPaymentProvider();
}
