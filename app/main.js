// Payday Ledger — router and shell. The shell holds the header and nav; each
// page is lazy-loaded with a literal import() so the first load stays small.

import { store } from './store.js';

const NAV = [
  { hash: '#/', label: 'Dashboard', load: () => import('./views/dashboard.js').then((m) => m.renderDashboard()) },
  { hash: '#/paydays', label: 'Paydays & Income', load: () => import('./views/paydays.js').then((m) => m.renderPaydays()) },
  { hash: '#/transactions', label: 'Transactions', load: () => import('./views/transactions.js').then((m) => m.renderTransactions()) },
  { hash: '#/bills', label: 'Bills & Goals', load: () => import('./views/bills.js').then((m) => m.renderBills()) },
  { hash: '#/insights', label: 'History & Insights', load: () => import('./views/insights.js').then((m) => m.renderInsights()) },
];

const BINDERS = {
  '#/transactions': (root) => import('./views/transactions.js').then((m) => m.bindTransactions(root)),
  '#/bills': (root) => import('./views/bills.js').then((m) => m.bindBills(root)),
};

function currentRoute() {
  const hash = location.hash || '#/';
  return NAV.find((n) => n.hash === hash) || NAV[0];
}

function renderShell() {
  const route = currentRoute();
  document.querySelector('#nav').innerHTML = NAV.map(
    (n) => `<a href="${n.hash}" class="${n.hash === route.hash ? 'active' : ''}">${n.label}</a>`,
  ).join('');
}

async function renderRoute() {
  const route = currentRoute();
  renderShell();
  const view = document.querySelector('#view');
  view.innerHTML = await route.load();
  const bind = BINDERS[route.hash];
  if (bind) await bind(view);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', renderRoute);

// ---- Self-test: ?selftest=1 runs the checks and writes PASS/FAIL into the
// page, so a headless run can read the verdict from the DOM.
async function selfTest() {
  const results = [];
  const check = (name, ok) => results.push((ok ? 'PASS' : 'FAIL') + ' ' + name);
  const tick = () => new Promise((r) => setTimeout(r, 50));

  try {
    await renderRoute();
    await tick();
    check('nav has 5 links', document.querySelectorAll('#nav a').length === 5);
    check('dashboard shows safe-to-spend', document.querySelector('.safe-amount') != null);
    check('dashboard lists bills due soon', document.querySelectorAll('.bill-list li').length >= 5);
    check('no placeholder text', !/lorem|placeholder|TODO|xxx/i.test(document.body.innerText));

    for (const n of NAV.slice(1)) {
      location.hash = n.hash;
      await tick();
      await tick();
      check('route ' + n.hash + ' renders', document.querySelector('#view').innerText.trim().length > 200);
    }

    // Transactions: filter, then add a row through the real form.
    location.hash = '#/transactions';
    await tick();
    await tick();
    const rowsBefore = document.querySelectorAll('[data-testid="txn-rows"] tr').length;
    const cat = document.querySelector('#f-category');
    cat.value = 'food';
    cat.dispatchEvent(new Event('change', { bubbles: true }));
    await tick();
    await tick();
    const foodRows = document.querySelectorAll('[data-testid="txn-rows"] tr').length;
    check('category filter narrows rows', foodRows > 0 && foodRows < rowsBefore);
    const form = document.querySelector('#add-txn');
    form.querySelector('[name="desc"]').value = 'Self-test groceries';
    form.querySelector('[name="amount"]').value = '-12.34';
    form.querySelector('[name="category"]').value = 'food';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await tick();
    await tick();
    check('add-transaction adds a row', document.body.innerText.includes('Self-test groceries'));
    check('balance updated after add', document.body.innerText.includes('7,824.81'));

    // Bills: mark a bill paid and confirm the button flips.
    location.hash = '#/bills';
    await tick();
    await tick();
    const btn = document.querySelector('[data-testid="pay-water"]');
    check('water bill starts unpaid', btn && btn.textContent.includes('Mark paid'));
    btn.click();
    await tick();
    await tick();
    const btnAfter = document.querySelector('[data-testid="pay-water"]');
    check('mark-paid flips to paid', btnAfter && btnAfter.textContent.includes('Paid'));

    // Insights: totals banner and chart render.
    location.hash = '#/insights';
    await tick();
    await tick();
    check('insights totals banner has 6 cells', document.querySelectorAll('.total-cell').length === 6);
    check('insights chart renders', document.querySelectorAll('.pva-row').length === 6);
    check('insights donut renders', document.querySelector('.donut') != null);
  } catch (err) {
    results.push('FAIL exception: ' + err.message);
  }

  const passed = results.every((r) => r.startsWith('PASS'));
  const div = document.createElement('div');
  div.id = 'selftest-results';
  div.textContent = (passed ? 'SELFTEST PASS' : 'SELFTEST FAIL') + '\n' + results.join('\n');
  document.body.appendChild(div);
  document.title = passed ? 'SELFTEST PASS' : 'SELFTEST FAIL';
}

renderRoute();
if (new URLSearchParams(location.search).has('selftest')) selfTest();
