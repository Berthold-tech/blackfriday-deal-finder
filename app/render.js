// HTML for the list, detail and compare pages. Every value from the data
// is escaped before it reaches the page; links to stores are the only URLs
// that leave the site, and only when the reader clicks them.

import { formatChecked, formatMoney, percentOff, saved, verdictLabel } from './verdict.js';
import { uniqueValues } from './filters.js';

export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function verdictClass(label) {
  return 'verdict-' + label.toLowerCase().replace(' ', '-');
}

function countBar(deals, shown) {
  const lows = deals.filter((d) => verdictLabel(d) === 'NEW LOW').length;
  const total = deals.reduce((sum, d) => sum + saved(d), 0);
  return `<p class="countbar"><span><strong>${shown.length}</strong> of ${deals.length} deals shown</span><span class="sep">·</span><span><strong>${lows}</strong> new lows</span><span class="sep">·</span><span><strong>${formatMoney(total)}</strong> total savings</span></p>`;
}

function toolbar(state, deals) {
  const categories = uniqueValues(deals, 'category');
  const stores = uniqueValues(deals, 'store');
  const catChips = ['All', ...categories].map((c) =>
    `<button type="button" class="chip" data-cat="${escape(c)}" aria-pressed="${state.category === c}">${escape(c)}</button>`).join('');
  const storeOptions = ['All', ...stores].map((s) =>
    `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('');
  const discChips = [[0, 'Any discount'], [30, '30% off +'], [50, '50% off +']].map(([v, label]) =>
    `<button type="button" class="chip" data-disc="${v}" aria-pressed="${state.minDiscount === v}">${label}</button>`).join('');
  const verdictChips = ['All', 'NEW LOW', 'STRONG', 'ROUTINE', 'TRAP'].map((v) =>
    `<button type="button" class="chip" data-verdict="${escape(v)}" aria-pressed="${state.verdict === v}">${escape(v)}</button>`).join('');
  return `<div class="toolbar">
    <div class="toolbar-row">
      <div class="search"><input type="search" id="q" placeholder="Search deals — try &quot;headphones&quot;" value="${escape(state.q)}" aria-label="Search deals"></div>
      <div class="store"><label for="store">Store</label><select id="store">${storeOptions}</select></div>
      <div class="sort"><label for="sort">Sort by</label><select id="sort">
        <option value="best"${state.sort === 'best' ? ' selected' : ''}>Best deal first</option>
        <option value="pct"${state.sort === 'pct' ? ' selected' : ''}>Biggest % off</option>
        <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Biggest $ saved</option>
      </select></div>
    </div>
    <div class="chips"><span class="chip-label">Category</span>${catChips}</div>
    <div class="chips"><span class="chip-label">Discount</span>${discChips}</div>
    <div class="chips"><span class="chip-label">Verdict</span>${verdictChips}<button type="button" class="reset" id="reset">Clear all filters</button></div>
  </div>`;
}

export function card(d) {
  const label = verdictLabel(d);
  const compare = d.compare
    ? `<a class="compare-link" href="#/compare/${encodeURIComponent(d.id)}">Compare ↕</a>` : '';
  return `<li class="card">
    <div class="card-top"><span class="store-badge">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
    <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
    <div class="price-row"><span class="sale">${formatMoney(d.price)}</span><span class="was"><s>${formatMoney(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></div>
    <div><span class="saved">Save ${formatMoney(saved(d))}</span> <span class="badges"><span class="verdict ${verdictClass(label)}">${escape(label)}</span></span></div>
    <p class="evidence">${escape(d.evidence)}</p>
    <p class="checked">Checked ${formatChecked(d.checked)} · Source: ${escape(d.source)}</p>
    <div class="card-links"><a href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a>${compare}</div>
  </li>`;
}

export function listPage(deals, shown, state) {
  const grid = shown.length
    ? `<ul class="grid">${shown.map(card).join('')}</ul>`
    : `<div class="empty"><h2>No deals match</h2><p>Try a different search or clear a filter — all 58 deals are still on the board.</p><button type="button" class="reset" id="reset">Clear all filters</button></div>`;
  return `<h1>Black Friday deals, checked today</h1>
  <p class="lede">Real prices from named stores, each with the usual price, the discount and an honest verdict — including two deals we flag rather than hype.</p>
  ${countBar(deals, shown)}
  ${toolbar(state, deals)}
  ${grid}`;
}

export function detailPage(d, others) {
  const label = verdictLabel(d);
  const compareRows = others.length > 1
    ? `<h2>Same product at other stores</h2>
      <table class="compare-table"><tr><th>Store</th><th>Price</th><th>Was</th><th>Off</th><th></th></tr>
      ${others.map((o) => `<tr${o.id === d.id ? ' class="best"' : ''}><td>${escape(o.store)}</td><td>${formatMoney(o.price)}</td><td>${formatMoney(o.was)}</td><td>${percentOff(o)}%</td><td><a href="#/deal/${encodeURIComponent(o.id)}">View</a></td></tr>`).join('')}
      </table>` : '';
  const compareLink = d.compare
    ? `<p><a href="#/compare/${encodeURIComponent(d.id)}">Compare this product across stores →</a></p>` : '';
  return `<a class="back" href="#/">&larr; All deals</a>
  <article class="detail">
    <div class="card-top"><span class="store-badge">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
    <h1>${escape(d.title)}</h1>
    <div class="price-row"><span class="sale">${formatMoney(d.price)}</span><span class="was"><s>${formatMoney(d.was)}</s> usual price</span><span class="off">${percentOff(d)}% off</span></div>
    <p><span class="saved">You save ${formatMoney(saved(d))}</span> <span class="verdict ${verdictClass(label)}">${escape(label)}</span></p>
    <p class="evidence">${escape(d.evidence)}</p>
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Checked</dt><dd>${formatChecked(d.checked)}</dd>
      <dt>Source</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p><a class="cta" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a></p>
    ${compareLink}
  </article>
  ${compareRows}`;
}

export function comparePage(group, items) {
  const name = items[0].title.replace(/ Gen 2$/, '');
  const rows = items.map((o) => {
    const best = o.price === Math.min(...items.map((i) => i.price));
    return `<tr${best ? ' class="best"' : ''}><td>${escape(o.store)}</td><td>${formatMoney(o.price)}</td><td>${formatMoney(o.was)}</td><td>${percentOff(o)}%</td><td><span class="verdict ${verdictClass(verdictLabel(o))}">${escape(verdictLabel(o))}</span></td><td><a href="#/deal/${encodeURIComponent(o.id)}">View</a> · <a href="${escape(o.url)}" rel="noopener" target="_blank">Store ↗</a></td></tr>`;
  }).join('');
  const best = items.reduce((a, b) => (a.price <= b.price ? a : b));
  return `<a class="back" href="#/">&larr; All deals</a>
  <h1>Compare: ${escape(name)}</h1>
  <p class="lede">The same product at ${items.length} stores, checked ${formatChecked(items[0].checked)}. Lowest price: <strong>${formatMoney(best.price)} at ${escape(best.store)}</strong> — ${formatMoney(best.price < Math.max(...items.map((i) => i.price)) ? Math.max(...items.map((i) => i.price)) - best.price : 0)} less than the other listing.</p>
  <table class="compare-table"><tr><th>Store</th><th>Price</th><th>Was</th><th>Off</th><th>Verdict</th><th>Links</th></tr>${rows}</table>
  <p>Each listing links to its own store page so you can confirm the price before buying.</p>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all 58 deals</a>.</p>`;
}
