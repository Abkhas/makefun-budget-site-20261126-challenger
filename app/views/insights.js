// Payday Ledger — History & insights view: past months preserved, planned vs
// actual per month, the essentials vs discretionary split, the
// budget-vs-actual chart and a per-item trend with 6-month averages.

import { store } from '../store.js';
import { money, moneyShort, pct } from '../format.js';
import { planVsActual, essentialsDonut } from '../charts.js';

export function renderInsights() {
  const t = store.totalsBanner();
  const split = store.essentialsSplit();
  const history = store.history.map((h) => (h.actual == null ? { ...h, actual: store.novemberSpending() } : h));
  const november = history[history.length - 1];
  const over = november.actual - november.planned;
  const catLabel = (id) => (store.categories.find((c) => c.id === id) || {}).label || id;

  return `
  <header class="page-head page-head-tight">
    <h1>History &amp; insights</h1>
    <p>Six months of the household's budget, kept in full. November runs ${money(over)} over plan — winter coats and early holiday gifts, not a broken budget.</p>
  </header>

  <section class="totals-banner">
    <div class="total-cell"><span class="total-num">${t.categories}</span><span class="total-label">spending categories</span></div>
    <div class="total-cell"><span class="total-num">${t.transactions}</span><span class="total-label">November transactions</span></div>
    <div class="total-cell"><span class="total-num">${t.bills}</span><span class="total-label">monthly bills</span></div>
    <div class="total-cell"><span class="total-num">${t.goals}</span><span class="total-label">savings goals</span></div>
    <div class="total-cell"><span class="total-num">${t.debts}</span><span class="total-label">debts on a payoff plan</span></div>
    <div class="total-cell"><span class="total-num">${t.months}</span><span class="total-label">months of history</span></div>
  </section>

  <div class="grid-2 insights-grid">
    <section class="card">
      <h2>Budget vs actual · Jun – Nov 2026</h2>
      ${planVsActual(history)}
      <p class="card-note">November is through Nov 26. Five of the last six months landed within $100 of plan; August and October ran over on car repairs and a higher power bill.</p>
    </section>

    <section class="card">
      <h2>Essentials vs discretionary · November</h2>
      ${essentialsDonut(split.essential, split.discretionary)}
      <p class="card-note">Essentials are rent, utilities, food, transport and health. Discretionary is dining out, leisure, clothing and gifts — ${money(split.discretionary, { cents: false })} this month, and the coats and gifts are most of it.</p>
    </section>
  </div>

  <section class="card trend-card">
    <h2>Per-item trend — this month vs the 6-month average</h2>
    <table class="ledger-table">
      <thead><tr><th>Category</th><th class="num">6-mo average</th><th class="num">November so far</th><th class="num">Difference</th><th>Reading</th></tr></thead>
      <tbody>
        ${store.trends
          .map((tr) => {
            const diff = Math.round((tr.thisMonth - tr.avg6) * 100) / 100;
            const reading =
              diff > 50 ? 'Well above average — one-off spending' : diff > 0 ? 'A little above average' : diff < -50 ? 'Well below average' : 'About average';
            return `<tr><td>${tr.label}</td><td class="num">${money(tr.avg6, { cents: false })}</td><td class="num">${money(tr.thisMonth, { cents: false })}</td><td class="num ${diff > 0 ? 'out' : 'in'}">${diff > 0 ? '+' : ''}${money(diff, { cents: false })}</td><td>${reading}</td></tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <p class="card-note">Clothing is $146 above its average because of the winter coats on Nov 20; gifts are $144 above because holiday shopping started early. Utilities are $116 below average — a mild November kept the heating bill down.</p>
  </section>

  <section class="card">
    <h2>What to do next</h2>
    <ul class="plain-list">
      <li><strong>Hold the line on gifts:</strong> the holiday fund has ${money(640, { cents: false })} of its ${money(900, { cents: false })} target — the remaining ${money(260, { cents: false })} covers December gifts without touching the emergency fund.</li>
      <li><strong>Safe to spend is ${money(store.safeToSpend())}:</strong> at ${moneyShort(store.safeToSpend() / store.daysLeftInPeriod())} a day it carries the household to Dec 3, when Sam's check lands.</li>
      <li><strong>December bonus:</strong> Sam's $420 quarterly bonus is unbudgeted — send it to the emergency fund and it passes $4,600.</li>
    </ul>
  </section>`;
}
