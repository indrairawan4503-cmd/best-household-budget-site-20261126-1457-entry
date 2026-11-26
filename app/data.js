// Example household data. Everything here is made-up sample data for the
// Alvarez household (two adults, one child, renting in a mid-size city),
// shown so the tools work out of the box. The user edits it in the app;
// nothing here is fetched from anywhere.

export const HOUSEHOLD = {
  name: "The Alvarez household",
  note: "Example household: two adults, one child, renting. Monthly take-home pay $5,400.",
  month: "November 2026",
  income: [
    { source: "Maya — salary (take-home)", amount: 3200 },
    { source: "Jordan — salary (take-home)", amount: 2050 },
    { source: "Weekend tutoring", amount: 150 },
  ],
};

// Planned spending per category for the month. Zero-based: the plan must
// add up to income, so "left to assign" is $0 when the plan is complete.
export const PLAN = [
  { id: "housing",    label: "Housing",     planned: 1450, color: "#0e7c6b" },
  { id: "food",       label: "Food & groceries", planned: 720, color: "#1d5fae" },
  { id: "transport",  label: "Transport",   planned: 380, color: "#6a4fb3" },
  { id: "utilities",  label: "Utilities & phone", planned: 310, color: "#b7791f" },
  { id: "fun",        label: "Fun & eating out", planned: 240, color: "#c2517a" },
  { id: "kids",       label: "Kids & school", planned: 200, color: "#2f8f5b" },
  { id: "savings",    label: "Savings",     planned: 600, color: "#0e7c6b" },
  { id: "debt",       label: "Extra debt payment", planned: 500, color: "#b3362b" },
  { id: "other",      label: "Everything else", planned: 1000, color: "#5b6b80" },
];

export const TRANSACTIONS = [
  { id: 1, date: "2026-11-02", payee: "City Rent Co.",        category: "housing",    amount: 1450, note: "November rent" },
  { id: 2, date: "2026-11-03", payee: "GreenMart groceries",  category: "food",       amount: 96,   note: "Weekly shop" },
  { id: 3, date: "2026-11-04", payee: "Metro Transit",        category: "transport",  amount: 68,   note: "Monthly passes" },
  { id: 4, date: "2026-11-05", payee: "Power & Light Co.",    category: "utilities",  amount: 142,  note: "Electric + water" },
  { id: 5, date: "2026-11-07", payee: "GreenMart groceries",  category: "food",       amount: 121,  note: "Weekly shop" },
  { id: 6, date: "2026-11-08", payee: "Cinema night",         category: "fun",        amount: 38,   note: "Two tickets" },
  { id: 7, date: "2026-11-10", payee: "Card payment — extra", category: "debt",       amount: 500,  note: "Extra card payment" },
  { id: 8, date: "2026-11-11", payee: "Corner Cafe",          category: "fun",        amount: 24,   note: "Lunch out" },
  { id: 9, date: "2026-11-12", payee: "GreenMart groceries",  category: "food",       amount: 84,   note: "Weekly shop" },
  { id: 10, date: "2026-11-13", payee: "Fuel — North Station", category: "transport",  amount: 52,   note: "Petrol" },
  { id: 11, date: "2026-11-14", payee: "School supplies",      category: "kids",       amount: 46,   note: "Art kit" },
  { id: 12, date: "2026-11-15", payee: "Auto-transfer",        category: "savings",    amount: 600,  note: "To emergency fund" },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 10800, saved: 5400, note: "3 months of essential spending ($3,600/mo)" },
  { id: "holiday",   name: "Summer holiday", target: 1800,  saved: 950,  note: "Beach trip in July — $150/mo gets there" },
  { id: "car",       name: "Next car",       target: 6000,  saved: 1200, note: "Replace the 2011 hatchback" },
];

export const DEBTS = [
  { id: "card",   name: "Credit card",   balance: 2400, apr: 22.9, min: 65 },
  { id: "loan",   name: "Personal loan", balance: 3800, apr: 9.4,  min: 120 },
  { id: "store",  name: "Store card",    balance: 620,  apr: 26.9, min: 35 },
  { id: "family", name: "Family loan",   balance: 450,  apr: 0,    min: 25 },
];

export const BILLS = [
  { id: "rent",   name: "Rent",            amount: 1450, due: 1,  paid: true,  recurring: "Monthly" },
  { id: "power",  name: "Electric + water", amount: 142, due: 5,  paid: true,  recurring: "Monthly" },
  { id: "phone",  name: "Phones (2 lines)", amount: 96,  due: 12, paid: false, recurring: "Monthly" },
  { id: "internet", name: "Internet",      amount: 72,  due: 15, paid: false, recurring: "Monthly" },
  { id: "insurance", name: "Car insurance", amount: 118, due: 20, paid: false, recurring: "Monthly" },
  { id: "stream", name: "Streaming",       amount: 18,  due: 24, paid: false, recurring: "Monthly" },
  { id: "gym",    name: "Gym",             amount: 34,  due: 27, paid: false, recurring: "Monthly" },
];
