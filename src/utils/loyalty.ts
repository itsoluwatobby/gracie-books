export const LOYALTY_TIERS = {
  new: { label: 'New', className: 'bg-gray-100 text-gray-600' },
  bronze: { label: 'Bronze', className: 'bg-amber-100 text-amber-800' },
  silver: { label: 'Silver', className: 'bg-slate-200 text-slate-700' },
  gold: { label: 'Gold', className: 'bg-yellow-100 text-yellow-800' },
  platinum: { label: 'Platinum', className: 'bg-purple-100 text-purple-800' },
} as const;

export type LoyaltyTierKey = keyof typeof LOYALTY_TIERS;

// Minimum lifetime spend (in Naira) required to enter each tier. Editable by admins — see LoyaltyThresholdsEditor.
export type LoyaltyThresholds = {
  bronze: number;
  silver: number;
  gold: number;
  platinum: number;
};

export const DEFAULT_LOYALTY_THRESHOLDS: LoyaltyThresholds = {
  bronze: 1,
  silver: 20_000,
  gold: 100_000,
  platinum: 500_000,
};

export const getLoyaltyTier = (
  totalSpent: number,
  thresholds: LoyaltyThresholds = DEFAULT_LOYALTY_THRESHOLDS,
): LoyaltyTierKey => {
  if (totalSpent >= thresholds.platinum) return 'platinum';
  if (totalSpent >= thresholds.gold) return 'gold';
  if (totalSpent >= thresholds.silver) return 'silver';
  if (totalSpent >= thresholds.bronze) return 'bronze';
  return 'new';
};
