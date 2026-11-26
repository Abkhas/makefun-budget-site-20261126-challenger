// Payday Ledger — Transactions view: the November ledger with a running
// balance, working filters (category, search, pay period) and an
// add-transaction form that really adds a row and updates every total.

import { store } from '../store.js';
import { money, shortDate } from '../format.js';

let filterCategory = 'all';
let filterSearch = '';
let filterPeriod = 'all';

export function renderTransactions() {
  const rows = store.ledgerWithBalance();
  const filtered = rows.filter((t) => {
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (filterSearch && !t.desc.toLowerCase().includes(filterSearch.toLowerCase())) return false;
    if (filterPeriod === 'p1' && t.date >= '2026-11-20') return false;
    if (filterPeriod === 'p2' && t.date < '2026-11-20') return false;
    return true;
  });
  const spent = filtered.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0);
  const earned = filtered.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);

  return `
  <header class="page-head">
    <h1>Transactions · November 2026</h1>
    <p>The full ledger, newest first, with a running balance after every row. Add a transaction below and the balance, the dashboard safe-to-spend figure and the category bars all update at once.</p>
  </header>

  <section class="card filter-bar">
    <label>Category
      <select id="f-category" data-testid="filter-category">
        <option value="all">All categories</option>
        ${store.categories.map((c) => `<option value="${c.id}" ${filterCategory === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </label>
    <label>Pay period
      <select id="f-period" data-testid="filter-period">
        <option value="all" ${filterPeriod === 'all' ? 'selected' : ''}>All November</option>
        <option value="p1" ${filterPeriod === 'p1' ? 'selected' : ''}>Nov 1 – Nov 19</option>
        <option value="p2" ${filterPeriod === 'p2' ? 'selected' : ''}>Nov 20 – Dec 3</option>
      </select>
    </label>
    <label>Search
      <input id="f-search" data-testid="filter-search" type="search" placeholder="e.g. groceries" value="${filterSearch}">
    </label>
    <p class="filter-summary" data-testid="filter-summary">${filtered.length} of ${rows.length} rows · in ${money(earned)} · out ${money(spent)}</p>
  </section>

  <section class="card">
    <table class="ledger-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th class="num">Balance</th></tr></thead>
      <tbody data-testid="txn-rows">
        ${filtered
          .map(
            (t) => `<tr><td>${shortDate(t.date)}</td><td>${t.desc}</td><td>${(store.categories.find((c) => c.id === t.category) || {}).label || t.category}</td><td class="num ${t.amount < 0 ? 'out' : 'in'}">${money(t.amount)}</td><td class="num">${money(t.balance)}</td></tr>`,
          )
          .join('') || '<tr><td colspan="5">No transactions match these filters.</td></tr>'}
      </tbody>
    </table>
    <p class="card-note">Opening balance Nov 1: ${money(store.household.openingBalance)} · closing balance Nov 26: ${money(store.balance())}.</p>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-txn" data-testid="add-txn-form" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. Groceries — Corner Market" required></label>
      <label>Category
        <select name="category">
          ${store.categories.filter((c) => c.id !== 'income').map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
          <option value="income">Income</option>
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" step="0.01" placeholder="-42.10" required></label>
      <button type="submit">Add to ledger</button>
    </form>
    <p class="card-note">Use a negative amount for spending, positive for income. The row appears at the top of the ledger and the balance updates immediately.</p>
    <p class="form-status" data-testid="add-txn-status" aria-live="polite"></p>
  </section>`;
}

export function bindTransactions(root) {
  const rerender = () => {
    const view = document.querySelector('#view');
    if (view) {
      import('./transactions.js').then((m) => {
        view.innerHTML = m.renderTransactions();
        m.bindTransactions(view);
      });
    }
  };
  const cat = root.querySelector('#f-category');
  const per = root.querySelector('#f-period');
  const search = root.querySelector('#f-search');
  if (cat) cat.addEventListener('change', () => { filterCategory = cat.value; rerender(); });
  if (per) per.addEventListener('change', () => { filterPeriod = per.value; rerender(); });
  if (search) search.addEventListener('input', () => { filterSearch = search.value; rerender(); });
  const form = root.querySelector('#add-txn');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      store.addTransaction({
        date: data.get('date'),
        desc: data.get('desc'),
        category: data.get('category'),
        amount: parseFloat(data.get('amount')),
      });
      filterCategory = 'all';
      filterSearch = '';
      filterPeriod = 'all';
      rerender();
      const status = document.querySelector('[data-testid="add-txn-status"]');
      if (status) status.textContent = 'Added — the ledger, balance and safe-to-spend figure are updated.';
    });
  }
}
