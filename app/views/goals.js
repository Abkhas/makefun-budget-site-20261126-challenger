// Payday Ledger — Goals view (a section of the Bills & goals page):
// savings goals with progress bars and the two debts with payoff dates.

import { store } from '../store.js';
import { money, pct } from '../format.js';

export function renderGoals() {
  return `
  <section class="card">
    <h2>Savings goals</h2>
    <p class="card-sub">${money(store.goals.reduce((a, g) => a + g.saved, 0), { cents: false })} saved across ${store.goals.length} goals · ${money(store.household.savingsPerPeriod)} auto-transfer every pay period</p>
    <ul class="goal-list detailed">
      ${store.goals
        .map(
          (g) => `
        <li>
          <span class="goal-head"><span>${g.name}</span><span>${money(g.saved, { cents: false })} of ${money(g.target, { cents: false })} · ${pct(g.saved, g.target)}%</span></span>
          <span class="goal-track"><span class="goal-fill" style="width:${pct(g.saved, g.target)}%"></span></span>
          <span class="goal-sub">${g.note}</span>
        </li>`,
        )
        .join('')}
    </ul>
  </section>

  <section class="card">
    <h2>Debts — payoff plan</h2>
    <p class="card-sub">${money(store.debts.reduce((a, d) => a + d.balance, 0), { cents: false })} owed across ${store.debts.length} debts</p>
    <ul class="plain-list">
      ${store.debts
        .map(
          (d) => `
        <li><strong>${d.name}:</strong> ${money(d.balance)} left · ${money(d.monthly)} a month · clear by <strong>${d.payoff}</strong>. ${d.note}</li>`,
        )
        .join('')}
    </ul>
  </section>`;
}
