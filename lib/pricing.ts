export type PriceItem = {
  id?: string;
  name: string;
  amount: number;
  description?: string;
  imageUrl?: string | null;
};

export type MembershipPlan = PriceItem & {
  description: string;
};

export const DEFAULT_MEMBERSHIP_PLANS: MembershipPlan[] = [
  { name: "Daily — 24-hour access", amount: 1500, description: "Access for 24 hours from the time of payment." },
  { name: "7 days — flexible access", amount: 6000, description: "Seven access days, selected within a two-week period." },
  { name: "21 days — consecutive access", amount: 11000, description: "Twenty-one consecutive days of access." },
  { name: "Monthly — 1 calendar month", amount: 17000, description: "One calendar month of access; for example, 1 January to 1 February." },
  { name: "31 days — flexible access", amount: 25000, description: "Thirty-one access days, selected within a two-month period." },
  { name: "3 months — consecutive access", amount: 40000, description: "Three consecutive months of access." },
];
