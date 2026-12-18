# SVE REWARDS – Project Architecture

## 1. System Overview
SVE Rewards is a full-stack customer loyalty and digital scratch-coupon platform built for **SRI VASAVI ENTERPRISE (JAKKARAMAYA SHOP)**, Bethamcherla, Nandyal District, Andhra Pradesh, India.

## 2. High-Level Architecture
```
[Customer PWA / Android (Capacitor)] ──┐
[Cashier Counter Web App]              ├──▶ [Next.js App Router + API Routes]
[Owner / Manager Admin Dashboard]      ┘          │
                                                  ├──▶ [Firebase Auth (OTP + RBAC)]
                                                  ├──▶ [Cloud Firestore (Transactions)]
                                                  ├──▶ [Reward Engine (Deterministic)]
                                                  ├──▶ [PaymentProvider (Razorpay / Sandbox)]
                                                  └──▶ [VyaparAdapter (CSV/Excel + Lookup)]
```

## 3. Folder Structure
- `src/app/` – Next.js App Router pages & API route handlers
  - `src/app/(customer)/` – Customer PWA screens (Splash, Login, Home, Wallet, Scratch, History, Profile)
  - `src/app/cashier/` – Counter cashier interface (Customer search, Bill lookup, UPI QR, Coupon redemption)
  - `src/app/admin/` – Owner & Manager dashboard (Analytics, Rules, Campaigns, Staff, Reports, Audit Logs)
  - `src/app/api/` – Server-side REST APIs (Auth, Bills, Payments, Webhooks, Rewards, Coupons, Admin)
- `src/lib/` – Shared core modules
  - `src/lib/firebase/` – Client & Admin SDK initialization
  - `src/lib/types/` – Domain TypeScript interfaces & Zod schemas
  - `src/lib/rewards/` – Deterministic Reward Rule Engine & Coupon Lifecycle
  - `src/lib/payments/` – `PaymentProvider` interface, Razorpay adapter, Sandbox adapter
  - `src/lib/vyapar/` – `VyaparAdapter` (CSV/Excel parser & bill matching)
  - `src/lib/auth/` – RBAC middleware, session & OTP rate-limiting helpers
- `src/components/` – Reusable accessible UI components (Design System: Navy `#0A192F`, Gold `#D4AF37`)
- `tests/` – Unit, Integration, and E2E test suites (Vitest)
