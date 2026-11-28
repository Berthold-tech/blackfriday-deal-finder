// Filtering and sorting for the deal list. Pure functions over the deals
// array; main.js owns the state, this file only decides what is shown.

import { dealScore, percentOff, saved, verdictLabel } from './verdict.js';

// options: { q, category, store, minDiscount, verdict, sort }
//   q           — free text, matched against title + store + category
//   category    — one category, or "All"
//   store       — one store, or "All"
//   minDiscount — 0, 30 or 50 (percent off, at least)
//   verdict     — one verdict label, or "All"
//   sort        — "best" | "pct" | "saved"
export function applyFilters(deals, options) {
  const o = options || {};
  const q = (o.q || '').trim().toLowerCase();
  const category = o.category || 'All';
  const store = o.store || 'All';
  const minDiscount = o.minDiscount || 0;
  const verdict = o.verdict || 'All';
  const sort = o.sort || 'best';

  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (category !== 'All' && d.category !== category) return false;
    if (store !== 'All' && d.store !== store) return false;
    if (percentOff(d) < minDiscount) return false;
    if (verdict !== 'All' && verdictLabel(d) !== verdict) return false;
    return true;
  });

  out = out.slice();
  if (sort === 'pct') out.sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
  else if (sort === 'saved') out.sort((a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a));
  else out.sort((a, b) => dealScore(b) - dealScore(a));
  return out;
}

export function uniqueValues(deals, key) {
  return [...new Set(deals.map((d) => d[key]))].sort();
}
