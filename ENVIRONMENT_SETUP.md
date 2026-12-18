# ENVIRONMENT_SETUP.md

## Prerequisites
- Node.js 20+ (verified on v22.18.0)
- npm 10+
- Firebase Project (Authentication, Cloud Firestore, Cloud Messaging)
- Razorpay Merchant Account (with UPI Dynamic QR enabled for production)

## Local Setup
1. Copy `.env.example` to `.env.local`.
2. Set `PAYMENT_PROVIDER_MODE="sandbox"` for local development without live Razorpay credentials.
3. Configure Firebase Client & Admin credentials in `.env.local`.
4. Run `npm run dev` to start the local server at `http://localhost:3000`.
5. Run `npm run typecheck` and `npm test` to verify types and automated tests.
