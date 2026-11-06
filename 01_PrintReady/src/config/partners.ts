export type Partner = { name: string; url: string; description: string };

// Add only approved referral links after eligibility and payout verification.
// An empty list means no commercial module or external referral links are rendered.
export const partners: Partner[] = [];
