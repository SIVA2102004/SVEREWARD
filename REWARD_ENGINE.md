# REWARD_ENGINE.md

## Deterministic Reward Allocation
- Rules are configured by the **Owner** in the Admin Dashboard (no hardcoded reward values).
- Rules are evaluated in descending `priority` order.
- Eligibility checks:
  1. `enabled === true`
  2. `startDate <= now <= endDate`
  3. `minBillAmountPaise <= billAmountPaise <= maxBillAmountPaise`
  4. Campaign budget: `budgetUsedPaise + rewardPaise <= maxCampaignBudgetPaise`
- **Pre-allocation**: The reward amount is calculated and stored on the `Coupon` **before** the customer scratches. Scratching only transitions `ISSUED` -> `REVEALED` without changing the reward or expiry.
- **Validity**: Default 7 days from `issuedAt`.
