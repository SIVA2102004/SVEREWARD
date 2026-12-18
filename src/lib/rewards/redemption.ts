import type { Coupon } from '@/lib/types/domain';

export function isCouponExpired(coupon: Coupon, now: Date = new Date()): boolean {
  return now.getTime() > new Date(coupon.expiresAt).getTime();
}

export function revealCoupon(coupon: Coupon, now: Date = new Date()): Coupon {
  if (coupon.status === 'REVOKED') {
    throw new Error('Cannot reveal a revoked coupon');
  }
  if (isCouponExpired(coupon, now)) {
    throw new Error('Cannot reveal an expired coupon');
  }
  if (coupon.status === 'REVEALED' || coupon.status === 'RESERVED' || coupon.status === 'REDEEMED') {
    return coupon;
  }

  const nowIso = now.toISOString();
  return {
    ...coupon,
    status: 'REVEALED',
    revealedAt: coupon.revealedAt ?? nowIso,
    updatedAt: nowIso,
  };
}

export interface ReservationResult {
  coupon: Coupon;
  discountPaise: number;
  remainingPayablePaise: number;
}

export function reserveCouponForFutureBill(
  coupon: Coupon,
  targetBillId: string,
  targetBillAmountPaise: number,
  now: Date = new Date()
): ReservationResult {
  if (coupon.status === 'REVOKED') {
    throw new Error('Coupon is revoked');
  }
  if (coupon.status === 'REDEEMED') {
    throw new Error('Coupon has already been redeemed');
  }
  if (coupon.status === 'RESERVED') {
    throw new Error('Coupon is already reserved for another bill');
  }
  if (isCouponExpired(coupon, now)) {
    throw new Error('Coupon has expired');
  }
  if (targetBillId === coupon.originalBillId) {
    throw new Error('Coupon cannot be redeemed against its original bill');
  }
  if (targetBillAmountPaise < coupon.minFuturePurchasePaise) {
    throw new Error(
      `Bill amount must be at least ${coupon.minFuturePurchasePaise} paise to redeem this coupon`
    );
  }

  const discountPaise = Math.min(coupon.rewardAmountPaise, coupon.maxDiscountPaise, targetBillAmountPaise);
  const remainingPayablePaise = Math.max(0, targetBillAmountPaise - discountPaise);
  const nowIso = now.toISOString();

  return {
    coupon: {
      ...coupon,
      status: 'RESERVED',
      reservedForBillId: targetBillId,
      reservedAt: nowIso,
      updatedAt: nowIso,
    },
    discountPaise,
    remainingPayablePaise,
  };
}

export function confirmCouponRedemption(
  coupon: Coupon,
  targetBillId: string,
  now: Date = new Date()
): Coupon {
  if (coupon.status !== 'RESERVED' || coupon.reservedForBillId !== targetBillId) {
    throw new Error('Coupon is not reserved for this bill');
  }
  const nowIso = now.toISOString();
  return {
    ...coupon,
    status: 'REDEEMED',
    redeemedForBillId: targetBillId,
    redeemedAt: nowIso,
    updatedAt: nowIso,
  };
}

export function releaseCouponReservation(coupon: Coupon, now: Date = new Date()): Coupon {
  if (coupon.status !== 'RESERVED') {
    return coupon;
  }
  const nowIso = now.toISOString();
  return {
    ...coupon,
    status: coupon.revealedAt ? 'REVEALED' : 'ISSUED',
    reservedForBillId: null,
    reservedAt: null,
    updatedAt: nowIso,
  };
}
