import crypto from 'crypto';
import type { Coupon, RewardRule } from '@/lib/types/domain';

export interface RewardEvaluationInput {
  billId: string;
  billNumber: string;
  billAmountPaise: number;
  customerId: string;
  customerMobile: string;
  now?: Date;
}

export interface RewardAllocationResult {
  eligible: boolean;
  reason?: string;
  rule?: RewardRule;
  rewardAmountPaise: number;
  coupon?: Coupon;
}

export function generateUnpredictableCouponCode(): string {
  const bytes = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SVE-${bytes.slice(0, 4)}-${bytes.slice(4, 8)}`;
}

export function calculateRewardPaise(rule: RewardRule, billAmountPaise: number): number {
  let rawReward = 0;
  if (rule.rewardType === 'FIXED_AMOUNT' || rule.rewardType === 'SPECIAL_PROMO') {
    rawReward = rule.fixedRewardPaise ?? 0;
  } else if (rule.rewardType === 'PERCENTAGE_DISCOUNT') {
    const pct = rule.rewardPercentage ?? 0;
    rawReward = Math.floor((billAmountPaise * pct) / 100);
  }

  if (rawReward <= 0) return 0;
  return Math.min(rawReward, rule.maxDiscountPaise);
}

export function evaluateRewardRules(
  rules: RewardRule[],
  input: RewardEvaluationInput
): RewardAllocationResult {
  const now = input.now ?? new Date();
  const nowMs = now.getTime();

  // Sort by priority descending (deterministic)
  const sortedRules = [...rules].sort((a, b) => b.priority - a.priority);

  for (const rule of sortedRules) {
    if (!rule.enabled) continue;

    const startMs = new Date(rule.startDate).getTime();
    const endMs = new Date(rule.endDate).getTime();
    if (nowMs < startMs || nowMs > endMs) continue;

    if (input.billAmountPaise < rule.minBillAmountPaise) continue;
    if (rule.maxBillAmountPaise !== null && input.billAmountPaise > rule.maxBillAmountPaise) {
      continue;
    }

    const rewardPaise = calculateRewardPaise(rule, input.billAmountPaise);
    if (rewardPaise <= 0) continue;

    if (
      rule.maxCampaignBudgetPaise !== null &&
      rule.budgetUsedPaise + rewardPaise > rule.maxCampaignBudgetPaise
    ) {
      continue;
    }

    const validityDays = rule.validityDays > 0 ? rule.validityDays : 7;
    const issuedAt = now.toISOString();
    const expiresAt = new Date(nowMs + validityDays * 24 * 60 * 60 * 1000).toISOString();

    const coupon: Coupon = {
      id: `cpn_${crypto.randomUUID()}`,
      code: generateUnpredictableCouponCode(),
      customerId: input.customerId,
      customerMobile: input.customerMobile,
      originalBillId: input.billId,
      originalBillNumber: input.billNumber,
      ruleId: rule.id,
      ruleVersion: rule.version,
      rewardType: rule.rewardType,
      rewardAmountPaise: rewardPaise,
      rewardPercentage: rule.rewardPercentage,
      maxDiscountPaise: rule.maxDiscountPaise,
      minFuturePurchasePaise: rule.minFuturePurchasePaise,
      status: 'ISSUED',
      issuedAt,
      expiresAt,
      revealedAt: null,
      reservedForBillId: null,
      reservedAt: null,
      redeemedForBillId: null,
      redeemedAt: null,
      createdAt: issuedAt,
      updatedAt: issuedAt,
    };

    return {
      eligible: true,
      rule,
      rewardAmountPaise: rewardPaise,
      coupon,
    };
  }

  return {
    eligible: false,
    reason: 'No active reward rule matched eligibility or campaign budget.',
    rewardAmountPaise: 0,
  };
}
