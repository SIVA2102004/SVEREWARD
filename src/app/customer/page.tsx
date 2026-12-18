'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, Ticket, History, User, ArrowLeft, Clock, CheckCircle2 } from 'lucide-react';
import { ScratchCard } from '@/components/ScratchCard';

type Tab = 'dashboard' | 'wallet' | 'history' | 'purchases' | 'profile';
type CouponFilter = 'ISSUED' | 'REVEALED' | 'RESERVED' | 'REDEEMED' | 'EXPIRED';

export default function CustomerPortalPage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [couponFilter, setCouponFilter] = useState<CouponFilter>('ISSUED');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Sandbox sample coupon for UI preview (production uses Firestore API)
  const sampleCoupons = [
    {
      id: 'cpn_demo_1',
      code: 'SVE-8F4K-92A1',
      rewardText: '₹150 OFF',
      status: revealedIds['cpn_demo_1'] ? 'REVEALED' : 'ISSUED',
      issuedAt: '2026-12-18T10:00:00.000Z',
      expiresAt: '2026-12-25T10:00:00.000Z',
      minFuturePurchase: 1000,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-[#0A192F] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-1.5 rounded-lg hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-[#D4AF37]">SVE REWARDS</h1>
            <p className="text-[11px] text-slate-300">Customer Loyalty Wallet</p>
          </div>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/20 text-[#D4AF37] border border-[#D4AF37]/40">
          Sandbox Preview
        </span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'dashboard', label: 'Home', icon: Award },
            { id: 'wallet', label: 'Scratch Wallet', icon: Ticket },
            { id: 'history', label: 'Coupon History', icon: Clock },
            { id: 'purchases', label: 'Purchases', icon: History },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === item.id
                    ? 'bg-[#0A192F] text-[#D4AF37]'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-[#0A192F] text-white rounded-2xl p-6 shadow-md">
              <p className="text-xs uppercase tracking-wider text-[#D4AF37]">Welcome back</p>
              <h2 className="text-2xl font-bold mt-1">Valued Customer</h2>
              <p className="text-sm text-slate-300 mt-1">SRI VASAVI ENTERPRISE • JAKKARAMAYA SHOP</p>
              <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-white/10">
                <div>
                  <p className="text-xs text-slate-400">Available Coupons</p>
                  <p className="text-2xl font-bold text-[#D4AF37]">{sampleCoupons.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Rewards</p>
                  <p className="text-2xl font-bold">₹150</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Savings</p>
                  <p className="text-2xl font-bold text-emerald-400">₹0</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-[#0A192F] mb-3">Ready to Scratch</h3>
              {sampleCoupons.map((c) => (
                <ScratchCard
                  key={c.id}
                  couponCode={c.code}
                  rewardText={c.rewardText}
                  isRevealed={Boolean(revealedIds[c.id])}
                  expiresAt={c.expiresAt}
                  onReveal={() => setRevealedIds((prev) => ({ ...prev, [c.id]: true }))}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#0A192F]">Scratch Card Wallet</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {sampleCoupons.map((c) => (
                <div key={c.id} className="space-y-2">
                  <ScratchCard
                    couponCode={c.code}
                    rewardText={c.rewardText}
                    isRevealed={Boolean(revealedIds[c.id])}
                    expiresAt={c.expiresAt}
                    onReveal={() => setRevealedIds((prev) => ({ ...prev, [c.id]: true }))}
                  />
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-600 flex justify-between">
                    <span>Min. Future Purchase: ₹{c.minFuturePurchase}</span>
                    <span className="font-semibold text-[#0A192F]">{c.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#0A192F]">Coupon History</h2>
            <div className="flex flex-wrap gap-2">
              {(['ISSUED', 'REVEALED', 'RESERVED', 'REDEEMED', 'EXPIRED'] as CouponFilter[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setCouponFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    couponFilter === st
                      ? 'bg-[#D4AF37] text-[#0A192F]'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
              Showing {couponFilter} coupons from your account.
            </div>
          </div>
        )}

        {activeTab === 'purchases' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-[#0A192F] mb-2">Purchase History</h2>
            <p className="text-sm text-slate-500">
              Verified Vyapar bills and UPI payments will appear here once linked to your mobile number.
            </p>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0A192F]">Profile & Privacy (DPDP)</h2>
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              <span>Privacy & Communication Consent Recorded</span>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-50">
                Manage Consent
              </button>
              <button className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50">
                Request Account Deletion
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
