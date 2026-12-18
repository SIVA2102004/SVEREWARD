import { describe, it, expect } from 'vitest';
import crypto from 'crypto';
import { evaluateRewardRules } from '@/lib/rewards/engine';
import {
  revealCoupon,
  reserveCouponForFutureBill,
  confirmCouponRedemption,
  releaseCouponReservation,
} from '@/lib/rewards/redemption';
import { assertPermission } from '@/lib/auth/rbac';
import { parseVyaparCsv } from '@/lib/vyapar/adapter';
import { SandboxPaymentProvider } from '@/lib/payments/provider';
import type { RewardRule } from '@/lib/types/domain';

const sampleRule: RewardRule = {
  id: 'rule_1',
  campaignId: 'camp_1',
  campaignName: 'Test 5% Reward',
  enabled: true,
  startDate: '2026-01-01T00:00:00.000Z',
  endDate: '2027-01-01T00:00:00.000Z',
  minBillAmountPaise: 50000, // ₹500
  maxBillAmountPaise: null,
  rewardType: 'PERCENTAGE_DISCOUNT',
  rewardPercentage: 5,
  fixedRewardPaise: null,
  maxDiscountPaise: 25000, // ₹250 cap
  minFuturePurchasePaise: 100000, // ₹1000
  validityDays: 7,
  maxRewardsPerCustomer: null,
  maxRewardsPerDay: null,
  maxCampaignBudgetPaise: 100000, // ₹1000
  budgetUsedPaise: 0,
  priority: 10,
  version: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('SVE Rewards Core Engine & Security', () => {
  it('allocates deterministic reward with 7-day validity and caps at maxDiscountPaise', () => {
    const now = new Date('2026-06-01T10:00:00.000Z');
    const res = evaluateRewardRules([sampleRule], {
      billId: 'bill_1',
      billNumber: 'INV-101',
      billAmountPaise: 1000000, // ₹10,000 -> 5% = ₹500, capped at ₹250 (25000 paise)
      customerId: 'cust_1',
      customerMobile: '+919876543210',
      now,
    });

    expect(res.eligible).toBe(true);
    expect(res.rewardAmountPaise).toBe(25000);
    expect(res.coupon?.status).toBe('ISSUED');
    expect(res.coupon?.expiresAt).toBe('2026-06-08T10:00:00.000Z');
  });

  it('blocks reward allocation when campaign budget is exhausted', () => {
    const exhaustedRule = { ...sampleRule, budgetUsedPaise: 90000 };
    const res = evaluateRewardRules([exhaustedRule], {
      billId: 'bill_2',
      billNumber: 'INV-102',
      billAmountPaise: 1000000, // needs 25000, only 10000 left
      customerId: 'cust_1',
      customerMobile: '+919876543210',
    });
    expect(res.eligible).toBe(false);
  });

  it('prevents redeeming coupon against original bill, supports reservation, release, and redemption', () => {
    const now = new Date('2026-06-01T10:00:00.000Z');
    const { coupon } = evaluateRewardRules([sampleRule], {
      billId: 'bill_1',
      billNumber: 'INV-101',
      billAmountPaise: 200000, // ₹2,000 -> ₹100 reward
      customerId: 'cust_1',
      customerMobile: '+919876543210',
      now,
    });
    expect(coupon).toBeDefined();
    if (!coupon) return;

    const revealed = revealCoupon(coupon, now);
    expect(revealed.status).toBe('REVEALED');
    expect(revealed.expiresAt).toBe(coupon.expiresAt);

    // Same bill must be rejected
    expect(() => reserveCouponForFutureBill(revealed, 'bill_1', 200000, now)).toThrow(
      /original bill/i
    );

    // Future bill reservation succeeds
    const reserved = reserveCouponForFutureBill(revealed, 'bill_2', 200000, now);
    expect(reserved.coupon.status).toBe('RESERVED');
    expect(reserved.discountPaise).toBe(10000);
    expect(reserved.remainingPayablePaise).toBe(190000);

    // Concurrent reservation attempt fails
    expect(() => reserveCouponForFutureBill(reserved.coupon, 'bill_3', 200000, now)).toThrow(
      /already reserved/i
    );

    // Payment failure releases reservation safely
    const released = releaseCouponReservation(reserved.coupon, now);
    expect(released.status).toBe('REVEALED');

    // Re-reserve and confirm redemption
    const reReserved = reserveCouponForFutureBill(released, 'bill_2', 200000, now);
    const redeemed = confirmCouponRedemption(reReserved.coupon, 'bill_2', now);
    expect(redeemed.status).toBe('REDEEMED');
  });

  it('rejects expired coupons', () => {
    const issued = new Date('2026-06-01T10:00:00.000Z');
    const afterExpiry = new Date('2026-06-09T10:00:00.000Z');
    const { coupon } = evaluateRewardRules([sampleRule], {
      billId: 'bill_1',
      billNumber: 'INV-101',
      billAmountPaise: 200000,
      customerId: 'cust_1',
      customerMobile: '+919876543210',
      now: issued,
    });
    expect(coupon).toBeDefined();
    if (!coupon) return;

    expect(() => reserveCouponForFutureBill(coupon, 'bill_2', 200000, afterExpiry)).toThrow(
      /expired/i
    );
  });

  it('enforces RBAC: Cashier cannot access Owner settings', () => {
    expect(() => assertPermission('CASHIER', 'manage_reward_rules')).toThrow(/FORBIDDEN/);
    expect(() => assertPermission('OWNER', 'manage_reward_rules')).not.toThrow();
  });

  it('parses Vyapar CSV and detects duplicate invoices', () => {
    const csv = [
      'InvoiceNo,Date,CustomerMobile,TotalAmountINR',
      'INV-101,2026-06-01,9876543210,1500',
      'INV-101,2026-06-01,9876543210,1500',
      'INV-102,2026-06-01,9123456789,2500.50',
    ].join('\n');

    const result = parseVyaparCsv(csv);
    expect(result.imported).toHaveLength(2);
    expect(result.duplicatesSkipped).toEqual(['INV-101']);
    expect(result.imported[1].grossAmountPaise).toBe(250050);
  });

  it('verifies payment webhook HMAC-SHA256 signatures', () => {
    const provider = new SandboxPaymentProvider();
    const body = JSON.stringify({ eventId: 'evt_1', amountPaise: 10000 });
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'sandbox_webhook_secret';
    const validSig = crypto.createHmac('sha256', secret).update(body).digest('hex');

    expect(provider.verifyWebhookSignature(body, validSig)).toBe(true);
    expect(provider.verifyWebhookSignature(body, 'invalid_sig')).toBe(false);
  });
});
