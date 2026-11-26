// Payday Ledger — household state and every derived figure.
// The store owns the ledger rows and the bills' paid state; every screen asks
// it for the same computed numbers, so figures never drift between pages.

import { HOUSEHOLD, INCOME_SOURCES, BILLS, GOALS, DEBTS, TRANSACTIONS, HISTORY, TRENDS, CATEGORIES } from './data.js';
import { daysBetween } from './format.js';

const txns = TRANSACTIONS.map((t, i) => ({ ...t, id: 'tx' + i }));
const bills = BILLS.map((b) => ({ ...b }));
const goals = GOALS.map((g) => ({ ...g }));

const sum = (rows) => rows.reduce((a, r) => a + r.amount, 0);
const inRange = (d, a, b) => d >= a && d <= b;

export const store = {
  household: HOUSEHOLD,
  incomeSources: INCOME_SOURCES,
  bills,
  goals,
  debts: DEBTS,
  history: HISTORY,
  trends: TRENDS,
  categories: CATEGORIES,

  transactions() {
    return [...txns].sort((a, b) => (a.date < b.date ? 1 : -1));
  },

  // Running balance after each transaction, oldest first.
  ledgerWithBalance() {
    let balance = HOUSEHOLD.openingBalance;
    return [...txns]
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map((t) => {
        balance = Math.round((balance + t.amount) * 100) / 100;
        return { ...t, balance };
      })
      .reverse();
  },

  balance() {
    return Math.round((HOUSEHOLD.openingBalance + sum(txns)) * 100) / 100;
  },

  novemberIncome() {
    return sum(txns.filter((t) => t.category === 'income'));
  },

  novemberSpending() {
    return -sum(txns.filter((t) => t.amount < 0));
  },

  // Income landing inside the current pay period (Nov 20 – Dec 3).
  periodIncome() {
    const { start, end } = HOUSEHOLD.period;
    let total = 0;
    for (const src of INCOME_SOURCES) {
      for (const d of src.paydays) {
        if (inRange(d, start, end)) total += src.netPerPaycheck;
      }
    }
    return total;
  },

  // Fixed bills whose due date falls inside the current pay period, plus the
  // automatic savings transfer. Variable spending (groceries, gas) comes out
  // of the safe-to-spend figure instead, so nothing is counted twice.
  periodSetAsides() {
    const { start, end } = HOUSEHOLD.period;
    const due = bills.filter((b) => {
      if (b.dueDay == null) return false;
      const d = dueDateInPeriod(b.dueDay, start, end);
      return d != null;
    });
    const billsTotal = due.reduce((a, b) => a + b.monthly, 0);
    return { bills: due, billsTotal, savings: HOUSEHOLD.savingsPerPeriod, total: billsTotal + HOUSEHOLD.savingsPerPeriod };
  },

  spentThisPeriod() {
    const { start, end } = HOUSEHOLD.period;
    return -sum(txns.filter((t) => t.amount < 0 && inRange(t.date, start, HOUSEHOLD.today)));
  },

  // The hero number: income − set-asides − already spent this pay period.
  safeToSpend() {
    return Math.round((this.periodIncome() - this.periodSetAsides().total - this.spentThisPeriod()) * 100) / 100;
  },

  daysLeftInPeriod() {
    return daysBetween(HOUSEHOLD.today, HOUSEHOLD.period.end);
  },

  // Bills due from today through the next 7 days, soonest first. A bill counts
  // as paid for a due date only when its paid date is in the same month: the
  // rent paid on Nov 1 is November's rent, not the rent due Dec 1.
  dueSoon(days = 7) {
    const today = HOUSEHOLD.today;
    const horizon = addDays(today, days);
    return bills
      .filter((b) => b.dueDay != null)
      .map((b) => {
        const due = nextDueDate(b.dueDay, today);
        const paid = b.paid != null && b.paid.slice(0, 7) === due.slice(0, 7) ? b.paid : null;
        return { bill: b, due, paid };
      })
      .filter(({ due }) => due >= today && due <= horizon)
      .sort((a, b) => (a.due < b.due ? -1 : 1));
  },

  // Spending by category for November, largest first.
  spendingByCategory() {
    const totals = {};
    for (const t of txns) {
      if (t.amount >= 0) continue;
      totals[t.category] = (totals[t.category] || 0) - t.amount;
    }
    return Object.entries(totals)
      .map(([category, total]) => ({ category, total: Math.round(total * 100) / 100 }))
      .sort((a, b) => b.total - a.total);
  },

  essentialsSplit() {
    const byCat = {};
    for (const t of txns) {
      if (t.amount >= 0) continue;
      byCat[t.category] = (byCat[t.category] || 0) - t.amount;
    }
    let essential = 0;
    let discretionary = 0;
    for (const c of CATEGORIES) {
      const v = byCat[c.id] || 0;
      if (c.id === 'income') continue;
      if (c.essential) essential += v;
      else discretionary += v;
    }
    return { essential: Math.round(essential * 100) / 100, discretionary: Math.round(discretionary * 100) / 100 };
  },

  monthlyBillsTotal() {
    return bills.reduce((a, b) => a + b.monthly, 0);
  },

  totalsBanner() {
    return {
      categories: CATEGORIES.filter((c) => c.id !== 'income').length,
      transactions: txns.length,
      bills: bills.length,
      goals: goals.length,
      debts: DEBTS.length,
      months: HISTORY.length,
    };
  },

  addTransaction({ date, desc, category, amount }) {
    txns.push({ id: 'tx' + txns.length + Date.now(), date, desc, category, amount });
  },

  markBillPaid(id) {
    const b = bills.find((x) => x.id === id);
    if (b) b.paid = HOUSEHOLD.today;
  },

  markBillUnpaid(id) {
    const b = bills.find((x) => x.id === id);
    if (b) b.paid = null;
  },
};

// The next calendar date on/after `from` whose day-of-month is `dueDay`.
function nextDueDate(dueDay, from) {
  const [y, m] = from.split('-').map(Number);
  const candidate = (yy, mm) => {
    const last = new Date(yy, mm, 0).getDate();
    return String(yy) + '-' + String(mm).padStart(2, '0') + '-' + String(Math.min(dueDay, last)).padStart(2, '0');
  };
  const thisMonth = candidate(y, m);
  if (thisMonth >= from) return thisMonth;
  const nm = m === 12 ? 1 : m + 1;
  const ny = m === 12 ? y + 1 : y;
  return candidate(ny, nm);
}

function dueDateInPeriod(dueDay, start, end) {
  const d = nextDueDate(dueDay, start);
  return d >= start && d <= end ? d : null;
}

function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
