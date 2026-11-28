// Boot and routing for The Friday Cut. Hash routes, no page reloads:
//
//   #/                 the deal list, with search + filters + sort
//   #/deal/<id>        one deal, with its evidence and store link
//   #/compare/<id>     the same product at every store we found it
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilters } from './filters.js';
import { comparePage, detailPage, listPage, missingPage } from './render.js';

const app = document.getElementById('app');

const state = { q: '', category: 'All', store: 'All', minDiscount: 0, verdict: 'All', sort: 'best' };

// A filtered list can be shared as a link: `#/?q=headphones&category=Audio`
// presets the search and filters on load. Only parameters present in the
// hash change the state; typing in the search box is never overwritten.
function applyHashParams(hash) {
  const query = hash.split('?')[1];
  if (!query) return;
  const params = new URLSearchParams(query);
  if (params.has('q')) state.q = params.get('q') || '';
  if (params.has('category')) state.category = params.get('category') || 'All';
  if (params.has('store')) state.store = params.get('store') || 'All';
  if (params.has('minDiscount')) state.minDiscount = Number(params.get('minDiscount')) || 0;
  if (params.has('verdict')) state.verdict = params.get('verdict') || 'All';
  if (params.has('sort')) state.sort = params.get('sort') || 'best';
}

function sameProduct(d) {
  if (!d.compare) return [d];
  const other = deals.find((x) => x.id === d.compare.otherId);
  return other ? [d, other].sort((a, b) => a.price - b.price) : [d];
}

function renderList() {
  const shown = applyFilters(deals, state);
  app.innerHTML = listPage(deals, shown, state);
  document.title = 'The Friday Cut — Black Friday deal finder';
  wireList();
}

function wireList() {
  const q = app.querySelector('#q');
  const store = app.querySelector('#store');
  const sort = app.querySelector('#sort');
  if (q) q.addEventListener('input', () => { state.q = q.value; renderList(); keepFocus(); });
  if (store) store.addEventListener('change', () => { state.store = store.value; renderList(); });
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; renderList(); });
  app.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => { state.category = b.dataset.cat; renderList(); }));
  app.querySelectorAll('[data-disc]').forEach((b) =>
    b.addEventListener('click', () => { state.minDiscount = Number(b.dataset.disc); renderList(); }));
  app.querySelectorAll('[data-verdict]').forEach((b) =>
    b.addEventListener('click', () => { state.verdict = b.dataset.verdict; renderList(); }));
  const reset = app.querySelector('#reset');
  if (reset) reset.addEventListener('click', () => {
    Object.assign(state, { q: '', category: 'All', store: 'All', minDiscount: 0, verdict: 'All', sort: 'best' });
    renderList();
  });
}

// Re-rendering on each keystroke would drop the caret; put it back at the end.
function keepFocus() {
  const q = app.querySelector('#q');
  if (!q) return;
  q.focus();
  const end = q.value.length;
  q.setSelectionRange(end, end);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const compareMatch = hash.match(/^#\/compare\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    if (found) {
      document.title = `${found.title} | The Friday Cut`;
      app.innerHTML = detailPage(found, sameProduct(found));
    } else {
      document.title = 'Deal not found | The Friday Cut';
      app.innerHTML = missingPage();
    }
  } else if (compareMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(compareMatch[1]));
    if (found && found.compare) {
      document.title = `Compare ${found.title} | The Friday Cut`;
      app.innerHTML = comparePage(found.compare.group, sameProduct(found));
    } else {
      document.title = 'Deal not found | The Friday Cut';
      app.innerHTML = missingPage();
    }
  } else {
    applyHashParams(hash);
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
