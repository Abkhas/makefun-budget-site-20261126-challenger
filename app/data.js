// Payday Ledger — the household dataset (November 2026, fictional household).
// Every figure on every screen is derived from these arrays, so the dashboard,
// paydays, transactions, bills and insights pages can never disagree with each
// other. Amounts are USD; negative transaction amounts are money out.

export const HOUSEHOLD = {
  name: 'Mara & Sam Ellison',
  today: '2026-11-26',
  monthLabel: 'November 2026',
  period: { start: '2026-11-20', end: '2026-12-03', label: 'Nov 20 – Dec 3' },
  openingBalance: 3412.0,
  savingsPerPeriod: 400,
};

export const INCOME_SOURCES = [
  {
    id: 'mara',
    person: 'Mara Ellison',
    employer: 'Northgate Clinic',
    role: 'Clinic nurse, full time',
    schedule: 'Biweekly — every other Friday',
    netPerPaycheck: 2415,
    paydays: ['2026-11-06', '2026-11-20', '2026-12-04', '2026-12-18'],
    note: 'Net pay after tax, health cover and 401(k). Overtime in December adds about $180 per check.',
  },
  {
    id: 'sam',
    person: 'Sam Ellison',
    employer: 'Beacon Logistics',
    role: 'Warehouse supervisor',
    schedule: 'Monthly — the 1st of the month',
    netPerPaycheck: 3280,
    paydays: ['2026-11-02', '2026-12-01', '2027-01-01'],
    note: 'Net pay after tax and pension. A $420 quarterly bonus lands in December.',
  },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', essential: true },
  { id: 'utilities', label: 'Utilities', essential: true },
  { id: 'food', label: 'Food', essential: true },
  { id: 'transport', label: 'Transport', essential: true },
  { id: 'health', label: 'Health', essential: true },
  { id: 'dining', label: 'Dining out', essential: false },
  { id: 'leisure', label: 'Leisure', essential: false },
  { id: 'clothing', label: 'Clothing', essential: false },
  { id: 'gifts', label: 'Gifts', essential: false },
  { id: 'income', label: 'Income', essential: true },
];

// Monthly bills. perPaycheck is half the monthly amount: one pay period is
// half a month, so every bill is shown at its per-paycheck cost too.
export const BILLS = [
  { id: 'rent', name: 'Rent — Harborview Apartments', category: 'housing', monthly: 1850, dueDay: 1, avg6: 1850, paid: '2026-11-01' },
  { id: 'electric', name: 'Electric — City Power & Light', category: 'utilities', monthly: 148, dueDay: 24, avg6: 141, paid: '2026-11-24' },
  { id: 'water', name: 'Water & sewer — City Water', category: 'utilities', monthly: 62, dueDay: 28, avg6: 58, paid: null },
  { id: 'internet', name: 'Internet — Northline Broadband', category: 'utilities', monthly: 79, dueDay: 26, avg6: 79, paid: '2026-11-26' },
  { id: 'phone', name: 'Phone — Northline Mobile, 2 lines', category: 'utilities', monthly: 112, dueDay: 2, avg6: 112, paid: '2026-11-02' },
  { id: 'groceries', name: 'Groceries — Corner Market', category: 'food', monthly: 640, dueDay: null, avg6: 612, paid: null },
  { id: 'car-insurance', name: 'Car insurance — Beacon Mutual', category: 'transport', monthly: 186, dueDay: 1, avg6: 186, paid: null },
  { id: 'gas', name: 'Gas & transit — Route 9 Fuel', category: 'transport', monthly: 210, dueDay: null, avg6: 198, paid: null },
  { id: 'streaming', name: 'Streaming — Stream & news bundle', category: 'leisure', monthly: 54, dueDay: 30, avg6: 54, paid: null },
  { id: 'gym', name: 'Gym — Ironworks Fitness', category: 'health', monthly: 46, dueDay: 1, avg6: 46, paid: '2026-11-06' },
  { id: 'home-insurance', name: 'Home insurance — Beacon Mutual', category: 'housing', monthly: 94, dueDay: 15, avg6: 94, paid: '2026-11-14' },
  { id: 'subscriptions', name: 'Subscriptions — apps & magazines', category: 'leisure', monthly: 38, dueDay: 9, avg6: 41, paid: '2026-11-09' },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', saved: 4200, target: 10000, monthly: 250, note: 'Six months of essentials. Auto-transfer $250 every payday.' },
  { id: 'holiday', name: 'Holiday fund', saved: 640, target: 900, monthly: 150, note: 'Gifts and travel for December. Auto-transfer $150 every payday.' },
  { id: 'car', name: 'Next car fund', saved: 2150, target: 6000, monthly: 0, note: 'Replacing the 2014 sedan in 2028. Topped up from leftover pay.' },
];

export const DEBTS = [
  { id: 'card', name: 'Credit card — Northline Visa', balance: 1240, monthly: 310, payoff: 'March 2027', note: 'Paying $310 a month clears it before the 0% period ends.' },
  { id: 'car-loan', name: 'Car loan — Beacon Credit Union', balance: 8640, monthly: 412, payoff: 'June 2028', note: '2014 sedan, 4.9% APR. Extra $50 a month would finish it in April 2028.' },
];

// November 2026 ledger, oldest first. Income is positive, spending negative.
export const TRANSACTIONS = [
  { date: '2026-11-01', desc: 'Rent — Harborview Apartments', category: 'housing', amount: -1850 },
  { date: '2026-11-02', desc: 'Paycheck — Sam Ellison · Beacon Logistics', category: 'income', amount: 3280 },
  { date: '2026-11-02', desc: 'Phone — Northline Mobile (2 lines)', category: 'utilities', amount: -112 },
  { date: '2026-11-03', desc: 'Groceries — Corner Market', category: 'food', amount: -86.4 },
  { date: '2026-11-04', desc: 'Gas — Route 9 Fuel', category: 'transport', amount: -42.1 },
  { date: '2026-11-05', desc: 'Groceries — Corner Market', category: 'food', amount: -64.25 },
  { date: '2026-11-06', desc: 'Paycheck — Mara Ellison · Northgate Clinic', category: 'income', amount: 2415 },
  { date: '2026-11-06', desc: 'Gym — Ironworks Fitness', category: 'health', amount: -46 },
  { date: '2026-11-08', desc: 'Groceries — Corner Market', category: 'food', amount: -92.15 },
  { date: '2026-11-09', desc: 'Subscriptions — apps & magazines', category: 'leisure', amount: -38 },
  { date: '2026-11-10', desc: 'Dining — Blue Door Bistro', category: 'dining', amount: -58.3 },
  { date: '2026-11-12', desc: 'Groceries — Corner Market', category: 'food', amount: -71.8 },
  { date: '2026-11-13', desc: 'Gas — Route 9 Fuel', category: 'transport', amount: -38.75 },
  { date: '2026-11-14', desc: 'Home insurance — Beacon Mutual', category: 'housing', amount: -94 },
  { date: '2026-11-16', desc: 'Groceries — Corner Market', category: 'food', amount: -88.9 },
  { date: '2026-11-18', desc: 'Pharmacy — Wellcare Drugs', category: 'health', amount: -34.6 },
  { date: '2026-11-19', desc: 'Groceries — Corner Market', category: 'food', amount: -57.4 },
  { date: '2026-11-20', desc: 'Paycheck — Mara Ellison · Northgate Clinic', category: 'income', amount: 2415 },
  { date: '2026-11-20', desc: 'Winter coats — Thread & Pine', category: 'clothing', amount: -210 },
  { date: '2026-11-21', desc: 'Groceries — Corner Market', category: 'food', amount: -94.55 },
  { date: '2026-11-22', desc: 'Gas — Route 9 Fuel', category: 'transport', amount: -45.2 },
  { date: '2026-11-22', desc: 'Pharmacy — Wellcare Drugs', category: 'health', amount: -28.4 },
  { date: '2026-11-23', desc: 'Dining — Blue Door Bistro', category: 'dining', amount: -41.75 },
  { date: '2026-11-24', desc: 'Electric — City Power & Light', category: 'utilities', amount: -148 },
  { date: '2026-11-24', desc: 'Holiday gifts — Paper Crane Toys', category: 'gifts', amount: -185 },
  { date: '2026-11-25', desc: 'Groceries — Corner Market', category: 'food', amount: -78.3 },
  { date: '2026-11-26', desc: 'Internet — Northline Broadband', category: 'utilities', amount: -79 },
];

// Planned vs actual spending, June – November 2026.
export const HISTORY = [
  { month: 'Jun 2026', planned: 3480, actual: 3512 },
  { month: 'Jul 2026', planned: 3480, actual: 3405 },
  { month: 'Aug 2026', planned: 3519, actual: 3588 },
  { month: 'Sep 2026', planned: 3519, actual: 3461 },
  { month: 'Oct 2026', planned: 3519, actual: 3597 },
  { month: 'Nov 2026', planned: 3519, actual: null, note: 'through Nov 26' },
];

// Per-category trend: 6-month average vs this month, for the insights page.
export const TRENDS = [
  { category: 'food', label: 'Groceries & food', avg6: 612, thisMonth: 633.75 },
  { category: 'utilities', label: 'Utilities', avg6: 455, thisMonth: 339 },
  { category: 'transport', label: 'Transport', avg6: 384, thisMonth: 126.05 },
  { category: 'dining', label: 'Dining out', avg6: 86, thisMonth: 100.05 },
  { category: 'leisure', label: 'Leisure', avg6: 92, thisMonth: 38 },
  { category: 'health', label: 'Health', avg6: 118, thisMonth: 109 },
  { category: 'clothing', label: 'Clothing', avg6: 64, thisMonth: 210 },
  { category: 'gifts', label: 'Gifts', avg6: 41, thisMonth: 185 },
];
