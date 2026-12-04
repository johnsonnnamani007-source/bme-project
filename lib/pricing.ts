export type PriceItem = {
  id?: string;
  name: string;
  amount: number;
  description?: string;
  imageUrl?: string | null;
  sizeOptions?: string[];
};

export type MembershipPlan = PriceItem & {
  description: string;
};

export const DEFAULT_MEMBERSHIP_PLANS: MembershipPlan[] = [
  { name: "Daily — 24-hour access", amount: 1500, description: "One 24-hour gym access period from the time payment is confirmed. A simple option for a single visit." },
  { name: "7 days — flexible access", amount: 6000, description: "Choose seven gym access days within two weeks. Confirm your preferred dates with BME." },
  { name: "21 days — consecutive access", amount: 11000, description: "Gym access for 21 consecutive days from your confirmed start date." },
  { name: "Monthly — 1 calendar month", amount: 17000, description: "Gym access for one calendar month, such as 1 January to 1 February." },
  { name: "31 days — flexible access", amount: 25000, description: "Choose 31 gym access days within two months. Confirm your preferred dates with BME." },
  { name: "3 months — consecutive access", amount: 40000, description: "Gym access for three consecutive months from your confirmed start date." },
];
