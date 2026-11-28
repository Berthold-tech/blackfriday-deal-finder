// Pure deal math: no DOM, no network. Every number shown on a card comes
// from here, so the discount on screen always matches price and was exactly.

// Whole-percent discount, rounded the same way everywhere on the site.
export function percentOff(deal) {
  if (!deal || !deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

// Dollars saved, to the cent.
export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// Verdict, derived from the deal's own numbers plus two flags recorded in
// data.js: `flag: "trap"` for a cut too small to hype, and `lowest: true`
// for the cheapest listing of the same product at any store we checked.
//   NEW LOW  — half price or better, or the lowest price for the same product
//   STRONG   — 30–49% off
//   ROUTINE  — under 30% off
//   TRAP     — flagged: a cut so small the honest call is to say so
export function verdictLabel(deal) {
  if (deal.flag === 'trap') return 'TRAP';
  const pct = deal.percentOff ?? percentOff(deal);
  if (pct >= 50 || deal.lowest) return 'NEW LOW';
  if (pct >= 30) return 'STRONG';
  return 'ROUTINE';
}

// Rank for "Best deal first": verdict first, then percent off, then dollars.
export function dealScore(deal) {
  const verdict = verdictLabel(deal);
  const rank = { 'NEW LOW': 400, STRONG: 300, ROUTINE: 100, TRAP: 0 }[verdict] ?? 0;
  return rank + percentOff(deal) + Math.min(saved(deal) / 50, 20);
}

export function formatMoney(n) {
  const v = Math.round(n * 100) / 100;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
}

// "2026-11-28T15:00:00Z" -> "28 Nov 2026, 15:00 UTC"
export function formatChecked(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}
