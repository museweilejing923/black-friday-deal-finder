// views.js — every piece of HTML the finder renders, in one place.
import { CHECKED_ON, VERDICT_INFO } from "./data.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function pctOff(d) {
  return Math.round((1 - d.sale / d.was) * 100);
}

export function saved(d) {
  return d.was - d.sale;
}

function pillClass(v) {
  return { "NEW LOW": "new-low", STRONG: "strong", GOOD: "good", MODEST: "modest" }[v] || "modest";
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function cardHTML(d) {
  return `<article class="card">
    <div class="card-top">
      <span class="glyph" aria-hidden="true">${d.icon}</span>
      <div>
        <h3><a class="name-link" href="#/deal/${d.id}">${esc(d.name)}</a></h3>
        <div class="store">${esc(d.store)}</div>
      </div>
    </div>
    <div class="prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">−${pctOff(d)}%</span>
    </div>
    <div class="save">You save ${money(saved(d))}</div>
    <div><span class="pill ${pillClass(d.verdict)}">${d.verdict}</span></div>
    <p class="evidence">${esc(d.evidence)}</p>
    <a class="view-link" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    <p class="checked">Checked ${CHECKED_ON} · Source: ${esc(d.source)}</p>
  </article>`;
}

export function gridHTML(deals) {
  if (!deals.length) {
    return `<div class="empty"><strong>No deals match.</strong><br>Try a different search or clear a filter.</div>`;
  }
  return `<div class="grid">${deals.map(cardHTML).join("")}</div>`;
}

export function detailHTML(d, prev, next) {
  const info = VERDICT_INFO[d.verdict] || "";
  return `<article class="detail">
    <a class="back" href="#/">&larr; All deals</a>
    <h2>${esc(d.name)}</h2>
    <p class="store-line">${esc(d.store)} &middot; ${esc(d.category)}</p>
    <div class="prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">−${pctOff(d)}%</span>
    </div>
    <p><span class="pill ${pillClass(d.verdict)}">${d.verdict}</span></p>
    <ul class="math">
      <li><span>Sale price</span><strong>${money(d.sale)}</strong></li>
      <li><span>Usual price</span><strong>${money(d.was)}</strong></li>
      <li><span>You save</span><strong>${money(saved(d))} (${pctOff(d)}%)</strong></li>
      <li><span>Checked</span><strong>${CHECKED_ON}</strong></li>
      <li><span>Price source</span><strong>${esc(d.source)}</strong></li>
    </ul>
    <div class="evidence-box">
      <h3>Why this verdict: ${d.verdict}</h3>
      <p>${esc(d.evidence)} ${esc(info)}</p>
    </div>
    <a class="view-link" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    <p class="checked">The store link goes to ${esc(d.store)}'s listing for this product. Prices move daily — confirm the price on the store page before you buy.</p>
    <nav class="pager">
      ${prev ? `<a href="#/deal/${prev.id}">&larr; ${esc(prev.name)}</a>` : "<span></span>"}
      ${next ? `<a href="#/deal/${next.id}">${esc(next.name)} &rarr;</a>` : "<span></span>"}
    </nav>
  </article>`;
}
