export const STRIPE_CONFIG = {
  currency: "usd",
  depositPercentage: 50,
  minimumDepositCents: 500, // $5 minimum deposit
} as const;

export function calculateDeposit(priceCents: number): number {
  const deposit = Math.round(
    (priceCents * STRIPE_CONFIG.depositPercentage) / 100
  );
  return Math.max(deposit, STRIPE_CONFIG.minimumDepositCents);
}
