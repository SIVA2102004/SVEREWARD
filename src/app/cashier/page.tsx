'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, QrCode, TicketCheck, IndianRupee, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CashierCounterPage() {
  const [mobile, setMobile] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [qrGenerated, setQrGenerated] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrProvider, setQrProvider] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'AWAITING_PAYMENT' | 'VERIFIED'>('IDLE');

  const handleGenerateQr = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountInr = Number(billAmount);
    if (!invoiceNumber || !Number.isFinite(amountInr) || amountInr <= 0) return;

    const res = await fetch('/api/payments/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        billId: `bill_${invoiceNumber}`,
        invoiceNumber,
        amountPaise: Math.round(amountInr * 100),
        customerMobile: mobile,
      }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setQrDataUrl(data.qrDataUrl);
    setQrProvider(data.provider);
    setQrGenerated(true);
    setPaymentStatus('AWAITING_PAYMENT');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-[#0A192F] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-1.5 rounded-lg hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-[#D4AF37]">SVE REWARDS • CASHIER COUNTER</h1>
            <p className="text-[11px] text-slate-300">SRI VASAVI ENTERPRISE (JAKKARAMAYA SHOP)</p>
          </div>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/20 text-[#D4AF37] border border-[#D4AF37]/40">
          Sandbox Mode
        </span>
      </header>

      <main className="max-w-5xl mx-auto p-4 sm:p-6 grid md:grid-cols-2 gap-6">
        {/* Left: Bill & Payment QR */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-[#0A192F]">
            <IndianRupee className="w-5 h-5 text-[#B8860B]" />
            <h2 className="text-lg font-bold">1. Bill & Dynamic UPI QR</h2>
          </div>

          <form onSubmit={handleGenerateQr} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Customer Mobile</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  className="px-3 py-2 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium inline-flex items-center gap-1"
                >
                  <Search className="w-4 h-4" /> Lookup
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Vyapar Invoice #</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="INV-2026-001"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Bill Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0A192F] text-white font-semibold hover:bg-[#112747] transition flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4 text-[#D4AF37]" /> Generate Dynamic UPI QR
            </button>
          </form>

          {qrGenerated && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {paymentStatus === 'AWAITING_PAYMENT' ? 'Awaiting Payment' : 'Payment Verified'}
                {qrProvider ? ` • ${qrProvider.replace('_', ' ').toUpperCase()}` : ''}
              </p>
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR for ₹${billAmount}`}
                  className="w-44 h-44 mx-auto rounded-xl border-2 border-[#0A192F] bg-white p-1"
                />
              ) : (
                <div className="w-44 h-44 mx-auto bg-white border-2 border-[#0A192F] rounded-xl flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
              <p className="text-xs text-slate-600">
                Invoice: <strong>{invoiceNumber}</strong> • Exact Amount: <strong>₹{billAmount}</strong>
              </p>
              <div className="flex items-center justify-center gap-1.5 text-xs text-amber-700 bg-amber-50 p-2 rounded-lg">
                <AlertCircle className="w-4 h-4" />
                <span>
                  {qrProvider === 'phonepe_business'
                    ? 'Verify payment in PhonePe Business app / Soundbox before completing.'
                    : 'Sandbox mode: configure MERCHANT_UPI_VPA in .env.local for live PhonePe Business QR.'}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Right: Future Purchase Coupon Redemption */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-[#0A192F]">
            <TicketCheck className="w-5 h-5 text-[#B8860B]" />
            <h2 className="text-lg font-bold">2. Redeem Customer Coupon</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Coupon Code</label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="SVE-XXXX-XXXX"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <button
              type="button"
              className="w-full py-2.5 rounded-lg bg-[#D4AF37] text-[#0A192F] font-bold hover:bg-[#c5a028] transition"
            >
              Validate & Reserve Coupon
            </button>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
              <p className="font-semibold text-[#0A192F] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Redemption Rules Enforced:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Cannot be redeemed against the original bill.</li>
                <li>Must be within 7-day validity window.</li>
                <li>Atomic reservation prevents concurrent double-redemption.</li>
                <li>Marked REDEEMED only after remaining payable amount is verified.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
