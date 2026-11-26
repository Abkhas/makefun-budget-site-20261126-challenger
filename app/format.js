// Payday Ledger — money and date formatting helpers, one job: turn raw
// numbers and ISO dates into the ledger's tabular figures and short dates.

export function money(n, { sign = false, cents = true } = {}) {
  const v = Math.abs(n);
  const body = v.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  const prefix = n < 0 ? '−$' : sign && n > 0 ? '+$' : '$';
  return prefix + body;
}

export function moneyShort(n) {
  return money(n, { cents: false });
}

// "Nov 26" from "2026-11-26".
export function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// "Thu, Nov 26" from "2026-11-26".
export function weekdayDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// Whole days from a to b (ISO dates).
export function daysBetween(a, b) {
  const ms = Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00');
  return Math.round(ms / 86400000);
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}
