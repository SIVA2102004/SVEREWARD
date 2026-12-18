# DATABASE_SCHEMA.md

## Cloud Firestore Collections
All financial, payment, reward, and coupon state changes are executed exclusively on the server using **Firestore Transactions** via `firebase-admin`.

### Core Collections
1. `businesses` – Business profile (SRI VASAVI ENTERPRISE / JAKKARAMAYA SHOP, Bethamcherla)
2. `branches` – Branch metadata (initial single branch)
3. `users` / `roles` / `staff_permissions` – Staff accounts (`OWNER`, `MANAGER`, `CASHIER`)
4. `customers` – Customer profiles keyed by UID, unique `mobile` (`+91XXXXXXXXXX`)
5. `customer_consents` – DPDP Act consent records (privacy, terms, marketing)
6. `bills` & `bill_items` – Imported/verified Vyapar invoices
7. `payment_orders`, `payments`, `payment_events` – Dynamic UPI QR orders, verified payments, idempotent webhook event logs
8. `reward_campaigns` & `reward_rules` – Admin-configured reward rules with `version` and `budgetUsedPaise`
9. `reward_assignments` – Deterministic link between `billId`, `ruleId`, `ruleVersion`, and `couponId`
10. `coupons` – Digital scratch coupons (`ISSUED`, `REVEALED`, `RESERVED`, `REDEEMED`, `EXPIRED`, `REVOKED`)
11. `coupon_reservations` & `coupon_redemptions` – Atomic reservation & future-bill redemption records
12. `refunds` – Refund/dispute records without deleting financial history
13. `notifications` – Push/SMS notification logs
14. `audit_logs` & `integration_sync_logs` – Immutable audit trail
15. `system_settings` – Business & integration configuration
