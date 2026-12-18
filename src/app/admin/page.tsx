'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Sliders,
  Megaphone,
  Ticket,
  CheckSquare,
  UserCog,
  BarChart3,
  Bell,
  Plug,
  ShieldAlert,
  Settings,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'bills', label: 'Bills', icon: FileText },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'reward-rules', label: 'Reward Rules', icon: Sliders },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'coupons', label: 'Coupons', icon: Ticket },
  { id: 'redemptions', label: 'Redemptions', icon: CheckSquare },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integration Settings', icon: Plug },
  { id: 'audit-logs', label: 'Audit Logs', icon: ShieldAlert },
  { id: 'settings', label: 'Business Settings', icon: Settings },
] as const;

export default function AdminDashboardPage() {
  const [activeSection, setActiveSection] = useState<string>('dashboard');

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0A192F] text-white flex-shrink-0">
        <div className="p-4 border-b border-white/10 flex items-center gap-2">
          <Link href="/" className="p-1.5 rounded-lg hover:bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-bold text-[#D4AF37] text-sm">SVE REWARDS ADMIN</h1>
            <p className="text-[11px] text-slate-400">SRI VASAVI ENTERPRISE</p>
          </div>
        </div>
        <nav className="p-2 space-y-1 overflow-y-auto max-h-[calc(100vh-64px)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                  activeSection === item.id
                    ? 'bg-[#D4AF37] text-[#0A192F] font-bold'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0A192F] capitalize">
              {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
            </h2>
            <p className="text-xs text-slate-500">
              Owner: JAKKA SURENDRA KUMAR GUPTA • Bethamcherla, Nandyal District, AP • Currency: INR (₹)
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-semibold border border-amber-300">
            Development Mode (No Live Production Data)
          </span>
        </div>

        {activeSection === 'dashboard' ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Customers', value: '0' },
              { label: 'Total Verified Payments', value: '₹0' },
              { label: 'Coupons Issued', value: '0' },
              { label: 'Coupons Redeemed', value: '0' },
              { label: 'Outstanding Reward Liability', value: '₹0' },
              { label: 'Actual Redeemed Discount', value: '₹0' },
              { label: 'Avg. Purchase Value', value: '₹0' },
              { label: 'Returning Customers', value: '0%' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-[#0A192F] mt-1">{stat.value}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm text-slate-600">
              Module <strong>{NAV_ITEMS.find((i) => i.id === activeSection)?.label}</strong> is connected to the
              server-side RBAC APIs. Configure Firebase &amp; Razorpay credentials in <code>.env.local</code> to
              manage live records.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
