// Payday Ledger — charts drawn with plain HTML and SVG, no library.
// Every chart is built from the same store figures the tables show.

import { money, pct } from './format.js';

// Horizontal bars: label, value, share of the largest bar.
export function categoryBars(rows, { maxLabel = 5 } = {}) {
  const max = Math.max(...rows.map((r) => r.total), 1);
  return rows
    .slice(0, maxLabel === 0 ? undefined : maxLabel)
    .map(
      (r) => `
      <div class="bar-row">
        <span class="bar-label">${r.label}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${Math.max(2, Math.round((r.total / max) * 100))}%"></span></span>
        <span class="bar-value">${money(r.total, { cents: false })}</span>
      </div>`,
    )
    .join('');
}

// Budget vs actual, one paired bar per month.
export function planVsActual(history) {
  const max = Math.max(...history.map((h) => Math.max(h.planned, h.actual || 0)), 1);
  const rows = history
    .map((h) => {
      const actual = h.actual == null ? '—' : money(h.actual, { cents: false });
      const over = h.actual != null && h.actual > h.planned;
      return `
      <div class="pva-row">
        <span class="pva-month">${h.month}${h.note ? ' <em>' + h.note + '</em>' : ''}</span>
        <span class="pva-bars">
          <span class="pva-bar planned" style="width:${Math.round((h.planned / max) * 100)}%"></span>
          <span class="pva-bar actual${over ? ' over' : ''}" style="width:${h.actual == null ? 0 : Math.round((h.actual / max) * 100)}%"></span>
        </span>
        <span class="pva-figures">plan ${money(h.planned, { cents: false })} · spent ${actual}</span>
      </div>`;
    })
    .join('');
  return `
    <div class="pva-legend"><span><i class="sw planned"></i> Planned</span><span><i class="sw actual"></i> Actual</span><span><i class="sw over"></i> Over plan</span></div>
    ${rows}`;
}

// Donut: essentials vs discretionary share of November spending.
export function essentialsDonut(essential, discretionary) {
  const total = essential + discretionary || 1;
  const e = pct(essential, total);
  const d = 100 - e;
  const r = 54;
  const c = 2 * Math.PI * r;
  const eLen = (e / 100) * c;
  return `
    <div class="donut-wrap">
      <svg class="donut" viewBox="0 0 140 140" role="img" aria-label="Essentials ${e} percent, discretionary ${d} percent">
        <circle cx="70" cy="70" r="${r}" class="donut-bg" />
        <circle cx="70" cy="70" r="${r}" class="donut-slice essential" stroke-dasharray="${eLen} ${c - eLen}" />
        <circle cx="70" cy="70" r="${r}" class="donut-slice discretionary" stroke-dasharray="${c - eLen} ${eLen}" stroke-dashoffset="${-eLen}" />
        <text x="70" y="66" class="donut-big">${e}%</text>
        <text x="70" y="84" class="donut-small">essentials</text>
      </svg>
      <ul class="donut-legend">
        <li><i class="sw essential"></i> Essentials — ${money(essential, { cents: false })} (${e}%)</li>
        <li><i class="sw discretionary"></i> Discretionary — ${money(discretionary, { cents: false })} (${d}%)</li>
      </ul>
    </div>`;
}
