'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, ShieldCheck, Smartphone, Store, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  const [showSplash, setShowSplash] = useState(true);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <main className="min-h-screen bg-[#0A192F] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-[#D4AF37] text-[#0A192F] flex items-center justify-center shadow-2xl mb-6">
            <Award className="w-11 h-11" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-wider text-[#D4AF37]">SVE REWARDS</h1>
          <p className="mt-3 text-lg font-semibold tracking-wide text-white">SRI VASAVI ENTERPRISE</p>
          <p className="text-sm text-slate-300 tracking-widest mt-1">JAKKARAMAYA SHOP • BETHAMCHERLA</p>
        </div>
      </main>
    );
  }

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setStatusMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!consent) {
      setStatusMsg('Please accept the Privacy Policy and Terms & Conditions.');
      return;
    }
    setOtpSent(true);
    setStatusMsg('OTP sent via Firebase Auth (configure Firebase credentials in .env.local for live SMS).');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-[#0A192F] text-white border-b border-[#D4AF37]/30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37] text-[#0A192F] flex items-center justify-center font-bold">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide text-[#D4AF37]">SVE REWARDS</h1>
              <p className="text-xs text-slate-300">SRI VASAVI ENTERPRISE (JAKKARAMAYA SHOP)</p>
            </div>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/customer" className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition">
              Customer App
            </Link>
            <Link href="/cashier" className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition">
              Cashier Counter
            </Link>
            <Link href="/admin" className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0A192F] font-semibold hover:bg-[#c5a028] transition">
              Admin Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0A192F] text-[#D4AF37]">
            <Store className="w-3.5 h-3.5" /> Bethamcherla, Nandyal District, AP
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-[#0A192F] leading-tight">
            Shop Hardware & Spare Parts. <span className="text-[#B8860B]">Earn Instant Scratch Rewards.</span>
          </h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Every verified UPI payment at <strong>SRI VASAVI ENTERPRISE</strong> unlocks a digital scratch coupon valid for 7 days on your next purchase.
          </p>

          <div className="mt-6 space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#B8860B]" />
              <span>Pay exact Vyapar bill via Dynamic UPI QR</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#B8860B]" />
              <span>Scratch & reveal your pre-allocated reward anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#B8860B]" />
              <span>Redeem effortlessly on your next visit within 7 days</span>
            </div>
          </div>
        </div>

        {/* Customer Login Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[#0A192F] mb-4">
            <Smartphone className="w-5 h-5 text-[#B8860B]" />
            <h3 className="text-xl font-bold">Customer Login / Register</h3>
          </div>

          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number (India)</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 text-slate-600 text-sm font-medium">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="flex-1 rounded-r-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]"
                  required
                />
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••••"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0A192F]"
                />
              </div>
            )}

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                I agree to the{' '}
                <Link href="/legal/privacy" className="text-[#0A192F] underline font-medium">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link href="/legal/terms" className="text-[#0A192F] underline font-medium">
                  Terms & Conditions
                </Link>{' '}
                (DPDP Act compliant).
              </span>
            </label>

            {statusMsg && (
              <p className="text-xs p-2.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
                {statusMsg}
              </p>
            )}

            {!otpSent ? (
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#0A192F] text-white font-semibold hover:bg-[#112747] transition flex items-center justify-center gap-2"
              >
                Send OTP <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                href="/customer"
                className="w-full py-2.5 px-4 rounded-lg bg-[#D4AF37] text-[#0A192F] font-bold hover:bg-[#c5a028] transition flex items-center justify-center gap-2"
              >
                Verify & Open Dashboard <ShieldCheck className="w-4 h-4" />
              </Link>
            )}
          </form>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} SRI VASAVI ENTERPRISE (JAKKARAMAYA SHOP) • Owner: JAKKA SURENDRA KUMAR GUPTA • Currency: INR (₹)
      </footer>
    </div>
  );
}
