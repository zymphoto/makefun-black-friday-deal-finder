// DealHound's front end: renders the deal board, its filters and sort, and a
// detail page per deal on hash routes (#/ and #/deal/<id>). No network calls:
// the deals live in deals.js and every filter runs in the browser.

import { deals, VERDICTS, CATEGORIES, STORES, CHECKED_AT } from "./deals.js";

const app = document.getElementById("app");

const state = {
  q: "",
  category: "All",
  store: "All stores",
  minOff: 0,
  sort: "discount",
};

function pct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

function save(d) {
  return d.was - d.price;
}

function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Shanghai",
  }) + " CST";
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (pct(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pct(b) - pct(a) || save(b) - save(a),
    saving: (a, b) => save(b) - save(a),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => verdictRank(a) - verdictRank(b) || pct(b) - pct(a),
  };
  return list.sort(by[state.sort] || by.discount);
}

function verdictRank(d) {
  return { lowest: 0, strong: 1, solid: 2, modest: 3 }[d.verdict];
}

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict v-${d.verdict}">${v.mark} ${v.label}</span>`;
}

function card(d) {
  return `<article class="card">
    <div class="card-top">
      <span class="store">${esc(d.store)}</span>
      <span class="cat">${esc(d.category)}</span>
    </div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="price-row"><span class="price">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">−${pct(d)}%</span></p>
    <p class="save">You save ${money(save(d))}</p>
    ${verdictBadge(d)}
    <p class="meta">Checked ${checkedLabel(d.checked)}</p>
    <a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  </article>`;
}

function toolbar(list) {
  const cats = CATEGORIES.map(
    (c) =>
      `<button class="chip${state.category === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`,
  ).join("");
  const stores = STORES.map(
    (s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`,
  ).join("");
  return `<section class="toolbar">
    <input id="q" type="search" placeholder="Search deals, stores, categories…" value="${esc(state.q)}" aria-label="Search deals">
    <div class="chips">${cats}</div>
    <div class="controls">
      <label>Store <select id="store">${stores}</select></label>
      <label>Min. discount <select id="minoff">
        ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${state.minOff === n ? " selected" : ""}>${n === 0 ? "Any" : n + "% or more"}</option>`).join("")}
      </select></label>
      <label>Sort by <select id="sort">
        <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
        <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
      </select></label>
    </div>
    <p class="count"><strong>${list.length}</strong> of ${deals.length} deals · sorted by ${{ discount: "biggest discount", saving: "biggest saving", price: "lowest price", verdict: "best verdict" }[state.sort]}</p>
  </section>`;
}

function renderList() {
  const list = filtered();
  const top = [...deals].sort((a, b) => save(b) - save(a)).slice(0, 3);
  app.innerHTML = `
    <section class="hero">
      <p class="kicker">BLACK FRIDAY · CYBER MONDAY 2026</p>
      <h1>Real deals, checked today.</h1>
      <p class="lede">17 Black Friday deals from Amazon, Best Buy, Target and Walmart — every price
      checked on Nov 28, 2026 against the store or a deals roundup that names it, with an
      honest verdict on whether each one is really a deal.</p>
      <p class="top3">Biggest savings right now:
        ${top.map((d) => `<a href="#/deal/${d.id}">${esc(d.title)} — save ${money(save(d))}</a>`).join(" · ")}</p>
    </section>
    ${toolbar(list)}
    ${list.length ? `<section class="grid">${list.map(card).join("")}</section>` : `<p class="empty">No deals match those filters. <button id="clear">Clear filters</button></p>`}
    <section class="how">
      <h2>How we check a deal</h2>
      <ol>
        <li><strong>Find it</strong> in a store's own Black Friday sale or a deals roundup that names the store.</li>
        <li><strong>Read the price</strong> at the store and note the usual price it is compared against.</li>
        <li><strong>Judge it honestly:</strong> 🔥 Lowest yet means the cheapest we have seen; ✅ Strong deal is 30%+ off a real price; ⚠️ Modest cut is a small saving where the product or bundle is the point.</li>
        <li><strong>Show the work:</strong> every card carries its check time and its source.</li>
      </ol>
      <p class="fine">Prices change fast on Black Friday — a deal can sell out or move before you click.
      All prices in USD, checked ${checkedLabel(CHECKED_AT)}. Sources: The Shortcut's Black Friday 2026
      live list (Nov 27), TradingView / Benzinga Black Friday roundup (Nov 27), FINCHANNEL Best Black
      Friday Deals 2026 (Nov 27). DealHound is an independent finder, not affiliated with any store.</p>
    </section>`;
  bindList();
}

function bindList() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.q = q.value;
    renderList();
    const nq = document.getElementById("q");
    nq.focus();
    nq.setSelectionRange(nq.value.length, nq.value.length);
  });
  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = b.dataset.cat;
      renderList();
    }),
  );
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  document.getElementById("minoff").addEventListener("change", (e) => {
    state.minOff = Number(e.target.value);
    renderList();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
  const clear = document.getElementById("clear");
  if (clear)
    clear.addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", store: "All stores", minOff: 0, sort: "discount" });
      renderList();
    });
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    app.innerHTML = `<p class="empty">No such deal. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  app.innerHTML = `
    <p class="crumbs"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
    <article class="detail">
      <h1>${esc(d.title)}</h1>
      <p class="price-row big"><span class="price">${money(d.price)}</span>
        <span class="was">${money(d.was)}</span>
        <span class="off">−${pct(d)}%</span></p>
      <p class="save big">You save ${money(save(d))} (${pct(d)}% off)</p>
      ${verdictBadge(d)}
      <p class="why"><strong>Is it really a deal?</strong> ${esc(d.note)}</p>
      <dl class="facts">
        <div><dt>Store</dt><dd>${esc(d.store)}</dd></div>
        <div><dt>Category</dt><dd>${esc(d.category)}</dd></div>
        <div><dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd></div>
        <div><dt>Source</dt><dd>${esc(d.source)}</dd></div>
      </dl>
      <a class="buy big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <p class="fine">Opens the product at ${esc(d.store)} in a new tab. Prices can change or sell out — the price above is the one we checked.</p>
    </article>
    ${same.length ? `<section><h2>More ${esc(d.category)}</h2><div class="grid">${same.map(card).join("")}</div></section>` : ""}`;
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else renderList();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
