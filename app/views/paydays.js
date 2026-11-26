// Payday Ledger — Paydays & income view: both income sources, their pay
// schedules, and every paycheck landing in November, with the variable-income
// note the household actually plans around.

import { store } from '../store.js';
import { money, weekdayDate, shortDate } from '../format.js';

export function renderPaydays() {
  const h = store.household;
  const novemberPaychecks = [];
  for (const src of store.incomeSources) {
    for (const d of src.paydays) {
      if (d.startsWith('2026-11')) novemberPaychecks.push({ date: d, src, amount: src.netPerPaycheck });
    }
  }
  novemberPaychecks.sort((a, b) => (a.date < b.date ? -1 : 1));
  const novemberTotal = novemberPaychecks.reduce((a, p) => a + p.amount, 0);
  const nextPayday = store.incomeSources
    .flatMap((src) => src.paydays.map((d) => ({ date: d, src })))
    .filter((p) => p.date > h.today)
    .sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  return `
  <header class="page-head page-head-tight">
    <h1>Paydays &amp; income</h1>
    <p>Two incomes, two rhythms. Mara is paid every other Friday, Sam on the 1st — the budget runs on paydays, not on the calendar month, so every bill is measured per paycheck.</p>
  </header>

  <div class="grid-2 paydays-grid">
    ${store.incomeSources
      .map(
        (src) => `
      <section class="card income-card">
        <h2>${src.person}</h2>
        <p class="card-sub">${src.role} · ${src.employer}</p>
        <p class="income-amount">${money(src.netPerPaycheck)} <span>net per paycheck</span></p>
        <p><strong>Schedule:</strong> ${src.schedule}</p>
        <p><strong>Next paydays:</strong> ${src.paydays.filter((d) => d >= h.today).map((d) => weekdayDate(d)).join(' · ')}</p>
        <p class="card-note">${src.note}</p>
      </section>`,
      )
      .join('')}
  </div>

  <section class="card paycheck-card">
    <h2>Every paycheck landing in November 2026</h2>
    <p class="card-sub">${novemberPaychecks.length} paychecks · ${money(novemberTotal)} total November income</p>
    <table class="ledger-table">
      <thead><tr><th>Date</th><th>Who</th><th>Employer</th><th>Schedule</th><th class="num">Net pay</th><th class="num">Running total</th></tr></thead>
      <tbody>
        ${(() => {
          let running = 0;
          return novemberPaychecks
            .map((p) => {
              running += p.amount;
              const landed = p.date <= h.today;
              return `<tr><td>${weekdayDate(p.date)}</td><td>${p.src.person}</td><td>${p.src.employer}</td><td>${p.src.schedule.split(' — ')[0]}</td><td class="num in">${money(p.amount)}</td><td class="num">${money(running)}</td><td>${landed ? 'landed' : 'due ' + shortDate(p.date)}</td></tr>`;
            })
            .join('');
        })()}
      </tbody>
    </table>
    <p class="card-note">Next payday: <strong>${nextPayday.src.person}, ${weekdayDate(nextPayday.date)} — ${money(nextPayday.src.netPerPaycheck)}</strong>. The current pay period (${h.period.label}) holds ${money(store.periodIncome())}: Mara's Nov 20 check plus Sam's Dec 1 check.</p>
  </section>

  <section class="card variable-card">
    <h2>Variable income — what we plan around</h2>
    <ul class="plain-list">
      <li><strong>Overtime (Mara):</strong> December shifts add about $180 per check. We never budget it until the check lands — it goes straight to the emergency fund.</li>
      <li><strong>Quarterly bonus (Sam):</strong> about $420 in December. Planned for the holiday fund, not for monthly bills.</li>
      <li><strong>Rule:</strong> only the two net paychecks above count as income. Anything extra is a bonus, never a bill payment.</li>
    </ul>
  </section>`;
}
