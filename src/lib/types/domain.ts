import { z } from 'zod';

export type UserRole = 'OWNER' | 'MANAGER' | 'CASHIER' | 'CUSTOMER';

export type CouponStatus =
  | 'ISSUED'
  | 'REVEALED'
  | 'RESERVED'
  | 'REDEEMED'
  | 'EXPIRED'
  | 'REVOKED';

export type PaymentStatus =
  | 'CREATED'
  | 'AWAITING_PAYMENT'
  | 'VERIFIED'
  | 'FAILED'
  | 'REFUNDED'
  | 'DISPUTED';

export type RewardType = 'FIXED_AMOUNT' | 'PERCENTAGE_DISCOUNT' | 'SPECIAL_PROMO';

export const IndianMobileSchema = z
  .string()
  .trim()
  .regex(/^(\+91)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export function normalizeIndianMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return `+91${digits.slice(-10)}`;
}

export interface RewardRule {
  id: string;
  campaignId: string;
  campaignName: string;
  enabled: boolean;
  startDate: string; // ISO UTC
  endDate: string;   // ISO UTC
  minBillAmountPaise: number;
  maxBillAmountPaise: number | null;
  rewardType: RewardType;
  rewardPercentage: number | null; // e.g., 2, 3, 5
  fixedRewardPaise: number | null;
  maxDiscountPaise: number;
  minFuturePurchasePaise: number;
  validityDays: number; // default 7
  maxRewardsPerCustomer: number | null;
  maxRewardsPerDay: number | null;
  maxCampaignBudgetPaise: number | null;
  budgetUsedPaise: number;
  priority: number; // higher number = higher priority
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  customerId: string;
  customerMobile: string;
  originalBillId: string;
  originalBillNumber: string;
  ruleId: string;
  ruleVersion: number;
  rewardType: RewardType;
  rewardAmountPaise: number;
  rewardPercentage: number | null;
  maxDiscountPaise: number;
  minFuturePurchasePaise: number;
  status: CouponStatus;
  issuedAt: string;
  expiresAt: string;
  revealedAt: string | null;
  reservedForBillId: string | null;
  reservedAt: string | null;
  redeemedForBillId: string | null;
  redeemedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  billDate: string;
  customerId: string | null;
  customerMobile: string;
  grossAmountPaise: number;
  discountAppliedPaise: number;
  netPayablePaise: number;
  source: 'VYAPAR_CSV' | 'VYAPAR_API' | 'STAFF_LOOKUP';
  paymentStatus: PaymentStatus;
  rewardIssued: boolean;
  couponId: string | null;
  createdAt: string;
  updatedAt: string;
}
