// Payday Ledger — Bills & goals view: every expense grouped by category with
// subtotals, a working mark-paid control, and the 6-month average next to
// every item, plus the savings goals and debts from goals.js.

import { store } from '../store.js';
import { money, moneyShort } from '../format.js';
import { renderGoals } from './goals.js';

export function renderBills() {
  const byCat = {};
  for (const b of store.bills) {
    (byCat[b.category] = byCat[b.category] || []).push(b);
  }
  const catLabel = (id) => (store.categories.find((c) => c.id === id) || {}).label || id;
  const total = store.monthlyBillsTotal();

  return `
  <header class="page-head">
    <h1>Bills &amp; goals</h1>
    <p>${store.bills.length} bills · ${money(total)} a month · ${moneyShort(total / 2)} per paycheck. Mark a bill paid and the due-soon list and the dashboard update at once.</p>
  </header>

  <div class="grid-2">
    <div>
      ${Object.entries(byCat)
        .map(([cat, bills]) => {
          const subtotal = bills.reduce((a, b) => a + b.monthly, 0);
          return `
          <section class="card">
            <h2>${catLabel(cat)} · ${money(subtotal)} / month</h2>
            <ul class="bill-list detailed">
              ${bills
                .map(
                  (b) => `
                <li>
                  <span class="bill-name">${b.name}</span>
                  <span class="bill-meta">${money(b.monthly)} / month · ${money(b.monthly / 2, { cents: false })} / paycheck · 6-mo avg ${money(b.avg6, { cents: false })}${b.dueDay ? ' · due the ' + b.dueDay + ordinal(b.dueDay) : ' · flexible'}</span>
                  <button class="paid-btn" data-bill="${b.id}" data-testid="pay-${b.id}">${b.paid ? 'Paid ✓ — undo' : 'Mark paid'}</button>
                </li>`,
                )
                .join('')}
            </ul>
          </section>`;
        })
        .join('')}
    </div>
    <div>${renderGoals()}</div>
  </div>`;
}

function ordinal(n) {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}

export function bindBills(root) {
  root.querySelectorAll('.paid-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bill;
      const bill = store.bills.find((b) => b.id === id);
      if (!bill) return;
      if (bill.paid) store.markBillUnpaid(id);
      else store.markBillPaid(id);
      const view = document.querySelector('#view');
      if (view) {
        import('./bills.js').then((m) => {
          view.innerHTML = m.renderBills();
          m.bindBills(view);
        });
      }
    });
  });
}
