// main.js — state, search, filters, sorting and hash routing.
// The whole finder runs from the data in data.js; nothing is fetched.
import { DEALS, CATEGORIES, STORES } from "./data.js";
import { gridHTML, detailHTML, saved, pctOff } from "./views.js";

const $ = (id) => document.getElementById(id);
const view = $("view");
const q = $("q");
const storeSel = $("store");
const minOffSel = $("minoff");
const sortSel = $("sort");
const countEl = $("count");
const pillsEl = $("categories");

let category = "";

for (const s of STORES) {
  const o = document.createElement("option");
  o.value = s;
  o.textContent = s;
  storeSel.appendChild(o);
}

for (const c of ["All", ...CATEGORIES]) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = c === "All" ? "All categories" : c;
  b.setAttribute("aria-pressed", c === "All" ? "true" : "false");
  b.addEventListener("click", () => {
    category = c === "All" ? "" : c;
    for (const btn of pillsEl.children) {
      btn.setAttribute("aria-pressed", btn === b ? "true" : "false");
    }
    render();
  });
  pillsEl.appendChild(b);
}

function filtered() {
  const needle = q.value.trim().toLowerCase();
  const store = storeSel.value;
  const minOff = Number(minOffSel.value);
  let list = DEALS.filter((d) => {
    if (category && d.category !== category) return false;
    if (store && d.store !== store) return false;
    if (pctOff(d) < minOff) return false;
    if (needle) {
      const hay = `${d.name} ${d.store} ${d.category} ${d.verdict}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  const sort = sortSel.value;
  const by = {
    pct: (a, b) => pctOff(b) - pctOff(a),
    save: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.sale - b.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  }[sort];
  return list.sort(by);
}

function render() {
  const hash = location.hash;
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const d = DEALS.find((x) => x.id === m[1]);
    if (d) {
      const i = DEALS.indexOf(d);
      view.innerHTML = detailHTML(d, DEALS[i - 1], DEALS[i + 1]);
      countEl.textContent = "";
      window.scrollTo(0, 0);
      return;
    }
  }
  const list = filtered();
  view.innerHTML = gridHTML(list);
  countEl.textContent =
    list.length === DEALS.length
      ? `Showing all ${DEALS.length} deals, sorted by ${sortSel.options[sortSel.selectedIndex].text.toLowerCase()}.`
      : `Showing ${list.length} of ${DEALS.length} deals.`;
}

function stats() {
  const totalSaved = DEALS.reduce((n, d) => n + saved(d), 0);
  $("stat-deals").textContent = String(DEALS.length);
  $("stat-savings").textContent = "$" + Math.round(totalSaved).toLocaleString("en-US");
  $("stat-stores").textContent = String(new Set(DEALS.map((d) => d.store)).size);
}

for (const el of [q, storeSel, minOffSel, sortSel]) {
  el.addEventListener("input", render);
}
window.addEventListener("hashchange", render);

stats();
render();
