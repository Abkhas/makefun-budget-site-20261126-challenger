// Payday Ledger — Dashboard view: "Safe to spend" for the current pay period.
// The cover screen: the hero question on every screen is what is safe to spend
// right now, with the bills due soon, category spending, goals and the newest
// transactions beside it.

import { store } from '../store.js';
import { money, moneyShort, shortDate, pct } from '../format.js';
import { categoryBars } from '../charts.js';

export function renderDashboard() {
  const h = store.household;
  const safe = store.safeToSpend();
  const income = store.periodIncome();
  const setAsides = store.periodSetAsides();
  const spent = store.spentThisPeriod();
  const daysLeft = store.daysLeftInPeriod();
  const perDay = Math.round((safe / Math.max(daysLeft, 1)) * 100) / 100;
  const dueSoon = store.dueSoon(7);
  const dueUnpaid = dueSoon.filter(({ paid }) => !paid).reduce((a, { bill }) => a + bill.monthly, 0);
  const byCat = store.spendingByCategory();
  const catLabel = (id) => (store.categories.find((c) => c.id === id) || {}).label || id;
  const recent = store.transactions().slice(0, 4);
  const perPaycheck = store.bills.map((b) => `${b.name.split(' — ')[0]} ${money(b.monthly / 2, { cents: false })}`).join(' · ');

  return `
  <section class="hero">
    <div class="hero-main">
      <p class="eyebrow">Safe to spend · pay period ${h.period.label}</p>
      <p class="safe-amount">${money(safe)}</p>
      <p class="safe-note">until Dec 3 — ${money(perDay)} a day for the ${daysLeft} days left in this pay period. Groceries, gas and fun come out of this number; the bills below are already set aside.</p>
    </div>
    <div class="hero-stats">
      <div class="stat"><span class="stat-label">Income this pay period</span><span class="stat-value">${money(income)}</span><span class="stat-sub">Mara Nov 20 $2,415 · Sam Dec 1 $3,280</span></div>
      <div class="stat"><span class="stat-label">Set aside for bills + savings</span><span class="stat-value">${money(setAsides.total)}</span><span class="stat-sub">Bills due ${money(setAsides.billsTotal)} · savings ${money(setAsides.savings)}</span></div>
      <div class="stat"><span class="stat-label">Spent so far this period</span><span class="stat-value">${money(spent)}</span><span class="stat-sub">Nov 20 – Nov 26 · balance ${money(store.balance())}</span></div>
    </div>
  </section>

  <p class="paycheck-strip"><strong>Per paycheck:</strong> ${perPaycheck} — all 12 bills together, ${moneyShort(store.monthlyBillsTotal() / 2)} per paycheck.</p>

  <div class="grid-3">
    <section class="card">
      <h2>Bills due in the next 7 days</h2>
      <p class="card-sub">${dueSoon.length} bills · ${money(dueUnpaid)} still unpaid</p>
      <ul class="bill-list">
        ${dueSoon
          .map(
            ({ bill, due, paid }) => `
          <li>
            <span class="bill-name">${bill.name}${paid ? ' <em class="paid-tag">paid ' + shortDate(paid) + '</em>' : ''}</span>
            <span class="bill-meta">due ${shortDate(due)} · ${money(bill.monthly)} · ${money(bill.monthly / 2, { cents: false })} / paycheck</span>
          </li>`,
          )
          .join('')}
      </ul>
      <p class="card-link"><a href="#/bills">All bills &amp; goals →</a></p>
    </section>

    <section class="card">
      <h2>Spending by category · November</h2>
      <p class="card-sub">${money(store.novemberSpending())} spent of ${money(store.novemberIncome())} earned</p>
      ${categoryBars(byCat.slice(0, 6).map((r) => ({ ...r, label: catLabel(r.category) })))}
      <p class="card-link"><a href="#/insights">History &amp; insights →</a></p>
    </section>

    <section class="card">
      <h2>Savings goals</h2>
      <ul class="goal-list">
        ${store.goals
          .map(
            (g) => `
          <li>
            <span class="goal-head"><span>${g.name}</span><span>${money(g.saved, { cents: false })} of ${money(g.target, { cents: false })}</span></span>
            <span class="goal-track"><span class="goal-fill" style="width:${pct(g.saved, g.target)}%"></span></span>
            <span class="goal-sub">${pct(g.saved, g.target)}% · ${money(g.target - g.saved, { cents: false })} to go</span>
          </li>`,
          )
          .join('')}
      </ul>
      <h2 class="subhead">Recent transactions</h2>
      <ul class="txn-list compact">
        ${recent
          .map(
            (t) => `
          <li><span>${shortDate(t.date)} · ${t.desc}</span><span class="${t.amount < 0 ? 'out' : 'in'}">${money(t.amount)}</span></li>`,
          )
          .join('')}
      </ul>
      <p class="card-link"><a href="#/transactions">Full ledger →</a></p>
    </section>
  </div>`;
}
