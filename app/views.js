// Views: one function per hash route. Each renders HTML into #app and wires
// its own controls, so every button and input on the page actually works.
import {
  state, money, totalIncome, totalPlanned, leftToAssign, spentByCategory,
  totalSpent, categoryLabel, addTransaction, deleteTransaction, setPlanned,
  setIncome, addToGoal, setBillPaid, resetExample,
} from "./state.js";
import { donut, planVsSpent, payoffSchedule } from "./charts.js";
import { fiftyThirtyTwenty, classifyPlan, emergencyMonths } from "./calc.js";
import { render } from "./main.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

function exampleNote() {
  return `<p class="example"><b>Example data:</b> ${esc(state.household.note)} ` +
    `Change any figure below — the totals update at once. ` +
    `<button class="ghost small" id="reset-example" type="button">Reset example</button></p>`;
}

function wireReset() {
  const btn = document.getElementById("reset-example");
  if (btn) btn.addEventListener("click", () => { resetExample(); location.hash = "#/"; render(); });
}

function zeroCard() {
  const left = leftToAssign();
  const cls = left === 0 ? "ok" : "warn";
  const msg = left === 0
    ? "Every dollar has a job — plan complete."
    : left > 0
      ? `${money(left)} still needs a job. Assign it below.`
      : `${money(-left)} over budget — trim a category.`;
  return `<div class="bigzero"><div class="lbl">Left to assign</div>` +
    `<div class="amt">${money(left)}</div><div class="${cls}">${msg}</div></div>`;
}

// --- Dashboard ---------------------------------------------------------------

export function viewHome(app) {
  const income = totalIncome();
  const planned = totalPlanned();
  const spent = totalSpent();
  const segs = state.plan.map((c) => ({ value: c.planned, color: c.color }));
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = [...state.transactions].slice(0, 5);
  app.innerHTML = `
    <div class="hero">
      <div>
        <h1>Give every dollar a job.</h1>
        <p class="lede">Zero-based budgeting for ${esc(state.household.name)} — ${esc(state.household.month)}. ` +
        `Income minus plan must equal zero. When it does, you have spent your month on purpose, before it happens.</p>
      </div>
      ${zeroCard()}
    </div>
    ${exampleNote()}
    <div class="grid">
      <div class="card stat"><div class="k">Monthly income</div><div class="v">${money(income)}</div><div class="s">3 sources · <a href="#/planner">edit income</a></div></div>
      <div class="card stat"><div class="k">Planned spending</div><div class="v">${money(planned)}</div><div class="s">${Math.round((planned / income) * 100)}% of income assigned</div></div>
      <div class="card stat"><div class="k">Spent so far</div><div class="v">${money(spent)}</div><div class="s">${money(planned - spent)} of the plan still unspent</div></div>
    </div>
    <div class="grid two">
      <div class="card">
        <h3>Where the plan goes</h3>
        <div class="donut-wrap">${donut(segs)}
          <ul class="legend">${state.plan.map((c) => `<li><span><span class="dot" style="background:${c.color}"></span>${esc(c.label)}</span><b>${money(c.planned)}</b></li>`).join("")}</ul>
        </div>
      </div>
      <div class="card">
        <h3>Planned vs spent</h3>
        ${planVsSpent(state.plan.map((c) => ({ label: c.label, planned: c.planned, spent: spentByCategory(c.id), color: c.color })))}
      </div>
      <div class="card">
        <h3>Savings goals</h3>
        ${state.goals.map((g) => {
          const pct = Math.round((g.saved / g.target) * 100);
          return `<div class="rowline" style="display:block"><div style="display:flex;justify-content:space-between"><span>${esc(g.name)}</span><b>${money(g.saved)} / ${money(g.target)}</b></div><div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% there</small></div>`;
        }).join("")}
        <p><a href="#/goals">Open goals →</a></p>
      </div>
      <div class="card">
        <h3>Bills still to pay</h3>
        ${unpaid.length ? unpaid.map((b) => `<div class="rowline"><span>${esc(b.name)} <small>due ${b.due} Nov</small></span><b>${money(b.amount)}</b></div>`).join("") : "<p>All bills paid for November.</p>"}
        <p><b>${money(unpaidTotal)}</b> due before month end · <a href="#/bills">Open bills →</a></p>
        <h3 style="margin-top:16px">Latest spending</h3>
        ${recent.map((t) => `<div class="rowline"><span>${esc(t.payee)} <small>${esc(t.date)}</small></span><b>−${money(t.amount)}</b></div>`).join("")}
        <p><a href="#/ledger">Open the ledger →</a></p>
      </div>
    </div>`;
  wireReset();
}

// --- Monthly Budget Planner ---------------------------------------------------

export function viewPlanner(app) {
  const income = totalIncome();
  const split = fiftyThirtyTwenty(income);
  const mine = classifyPlan(state.plan);
  const pct = (v) => Math.round((v / income) * 100);
  app.innerHTML = `
    <h1>Monthly Budget Planner</h1>
    <p class="lede">Plan November before it happens. Income minus plan must equal zero — every dollar gets a job.</p>
    ${exampleNote()}
    <div class="grid two">
      <div class="card">
        <h3>Income — ${money(income)}/month</h3>
        ${state.household.income.map((row, i) => `
          <div class="rowline"><span>${esc(row.source)}</span>
          <span>$ <input type="number" min="0" step="10" value="${row.amount}" data-income="${i}" aria-label="Income from ${esc(row.source)}"></span></div>`).join("")}
        <p class="muted">Edit an amount and the totals below update at once.</p>
      </div>
      <div class="card">
        <h3>Your plan vs 50 / 30 / 20</h3>
        <p class="muted">The classic split: 50% needs, 30% wants, 20% savings &amp; debt payoff.</p>
        ${[["Needs", mine.needs, split.needs], ["Wants", mine.wants, split.wants], ["Savings & debt", mine.savings, split.savings]].map(([label, mineV, guideV]) => `
          <div class="rowline" style="display:block"><div style="display:flex;justify-content:space-between"><span>${label}</span><span><b>${money(mineV)}</b> (${pct(mineV)}%) · guide ${money(guideV)} (${pct(guideV)}%)</span></div>
          <div class="bar"><i style="width:${Math.min(100, pct(mineV))}%"></i></div></div>`).join("")}
        <div class="callout"><b>Reading your plan:</b> needs ${pct(mine.needs)}% · wants ${pct(mine.wants)}% · savings &amp; debt ${pct(mine.savings)}%. ${mine.needs > split.needs ? "Needs run above 50% — that is normal while rent is high; the savings rate still holds." : "Needs sit inside the 50% guide."}</div>
      </div>
    </div>
    <div class="card wide" style="margin-top:14px">
      <h3>Envelope plan — edit any amount</h3>
      ${state.plan.map((c) => {
        const spent = spentByCategory(c.id);
        const left = c.planned - spent;
        return `<div class="rowline"><span><span class="dot" style="background:${c.color}"></span>${esc(c.label)} <small>spent ${money(spent)} · ${money(left)} left</small></span>
        <span>$ <input type="number" min="0" step="10" value="${c.planned}" data-plan="${c.id}" aria-label="Planned ${esc(c.label)}"></span></div>`;
      }).join("")}
      <div class="rowline"><span><b>Total planned</b></span><b>${money(totalPlanned())}</b></div>
      <div class="rowline"><span><b>Left to assign</b></span><b>${money(leftToAssign())}</b></div>
    </div>`;
  wireReset();
  app.querySelectorAll("[data-income]").forEach((el) =>
    el.addEventListener("change", () => { setIncome(+el.dataset.income, +el.value); render(); }));
  app.querySelectorAll("[data-plan]").forEach((el) =>
    el.addEventListener("change", () => { setPlanned(el.dataset.plan, +el.value); render(); }));
}

// --- Transaction ledger -------------------------------------------------------

export function viewLedger(app, query) {
  const filter = query.get("cat") || "all";
  const list = state.transactions.filter((t) => filter === "all" || t.category === filter);
  const spent = totalSpent();
  app.innerHTML = `
    <h1>Expense Ledger</h1>
    <p class="lede">Every dollar out, written down. Add a transaction and the category totals and the dashboard update at once.</p>
    ${exampleNote()}
    <div class="grid">
      <div class="card stat"><div class="k">Transactions</div><div class="v">${state.transactions.length}</div><div class="s">this month</div></div>
      <div class="card stat"><div class="k">Total spent</div><div class="v">${money(spent)}</div><div class="s">of ${money(totalPlanned())} planned</div></div>
      <div class="card stat"><div class="k">Biggest category</div><div class="v">${esc(categoryLabel(state.plan.reduce((a, b) => spentByCategory(a.id) > spentByCategory(b.id) ? a : b).id))}</div><div class="s">${money(Math.max(...state.plan.map((c) => spentByCategory(c.id))))} spent</div></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Add a transaction</h3>
      <form class="inline" id="add-tx">
        <span><label for="tx-date">Date</label><input type="date" id="tx-date" value="2026-11-26" required></span>
        <span><label for="tx-payee">Payee</label><input type="text" id="tx-payee" placeholder="e.g. GreenMart" required></span>
        <span><label for="tx-cat">Category</label><select id="tx-cat">${state.plan.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select></span>
        <span><label for="tx-amt">Amount ($)</label><input type="number" id="tx-amt" min="0" step="0.01" placeholder="0.00" required></span>
        <span><label for="tx-note">Note</label><input type="text" id="tx-note" placeholder="optional"></span>
        <button type="submit">Add transaction</button>
      </form>
      <p class="muted">Adding a transaction changes the category totals, the dashboard bars and the "spent so far" figure immediately.</p>
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Transactions</h3>
      <p><label for="filter-cat">Show category</label>
      <select id="filter-cat">${["all", ...state.plan.map((c) => c.id)].map((id) => `<option value="${id}" ${id === filter ? "selected" : ""}>${id === "all" ? "All categories" : esc(categoryLabel(id))}</option>`).join("")}</select></p>
      <table>
        <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
        ${list.map((t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.payee)}${t.note ? ` <small>— ${esc(t.note)}</small>` : ""}</td><td>${esc(categoryLabel(t.category))}</td><td class="num">−${money(t.amount)}</td><td><button class="danger small" data-del="${t.id}" type="button">Delete</button></td></tr>`).join("") || `<tr><td colspan="5">No transactions in this category yet.</td></tr>`}
        </tbody>
      </table>
      <p><b>Showing ${list.length} of ${state.transactions.length} · total ${money(list.reduce((s, t) => s + t.amount, 0))}</b></p>
    </div>`;
  wireReset();
  document.getElementById("add-tx").addEventListener("submit", (e) => {
    e.preventDefault();
    addTransaction({
      date: document.getElementById("tx-date").value,
      payee: document.getElementById("tx-payee").value.trim(),
      category: document.getElementById("tx-cat").value,
      amount: Math.round(+document.getElementById("tx-amt").value * 100) / 100,
      note: document.getElementById("tx-note").value.trim(),
    });
    render();
  });
  document.getElementById("filter-cat").addEventListener("change", (e) => {
    location.hash = e.target.value === "all" ? "#/ledger" : `#/ledger?cat=${e.target.value}`;
  });
  app.querySelectorAll("[data-del]").forEach((btn) =>
    btn.addEventListener("click", () => { deleteTransaction(+btn.dataset.del); render(); }));
}

// --- Savings goals ------------------------------------------------------------

export function viewGoals(app) {
  const essential = 3600;
  const em = emergencyMonths(essential, 3, 600, state.goals[0].saved);
  app.innerHTML = `
    <h1>Savings Goals</h1>
    <p class="lede">Name the goal, set the target, watch the bar move. Small automatic transfers beat big intentions.</p>
    ${exampleNote()}
    <div class="grid">
      ${state.goals.map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        const left = g.target - g.saved;
        return `<div class="card">
          <h3>${esc(g.name)}</h3>
          <div class="stat"><div class="v">${money(g.saved)} <small style="font-size:1rem;color:var(--ink-soft)">of ${money(g.target)}</small></div></div>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <p><b>${pct}%</b> there · ${money(left)} to go</p>
          <p class="muted">${esc(g.note)}</p>
          <form class="inline" data-goal-form="${g.id}">
            <span><label>Add savings ($)</label><input type="number" min="0" step="10" value="50" required></span>
            <button type="submit">Add to goal</button>
          </form>
        </div>`;
      }).join("")}
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Emergency fund calculator</h3>
      <p>Essential spending for this household: <b>${money(essential)}/month</b> (rent, food, transport, utilities). A 3-month cushion is <b>${money(em.target)}</b>.</p>
      <p>Already saved: <b>${money(state.goals[0].saved)}</b> · still to save: <b>${money(em.remaining)}</b> · at $600/month that takes <b>${em.months === 0 ? "0 — done" : em.months + " more months"}</b>.</p>
      <div class="callout"><b>Rule of thumb:</b> one month first, then three, then six. Keep it in a separate savings account you can reach in a day, not in investments.</div>
    </div>`;
  wireReset();
  app.querySelectorAll("[data-goal-form]").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      addToGoal(form.dataset.goalForm, +form.querySelector("input").value);
      render();
    }));
}

// --- Debt payoff --------------------------------------------------------------

export function viewDebt(app) {
  const total = state.debts.reduce((s, d) => s + d.balance, 0);
  const minSum = state.debts.reduce((s, d) => s + d.min, 0);
  const extra = 500;
  const result = payoffSchedule(state.debts, extra);
  const minOnly = payoffSchedule(state.debts, 0);
  app.innerHTML = `
    <h1>Debt Payoff</h1>
    <p class="lede">Three debts, ${money(total)} in total. Pay the minimums, then throw every spare dollar at one debt at a time until it is gone.</p>
    ${exampleNote()}
    <div class="grid">
      <div class="card stat"><div class="k">Total debt</div><div class="v">${money(total)}</div><div class="s">${state.debts.length} debts</div></div>
      <div class="card stat"><div class="k">Minimums / month</div><div class="v">${money(minSum)}</div><div class="s">before any extra payment</div></div>
      <div class="card stat"><div class="k">Extra in the plan</div><div class="v">${money(extra)}</div><div class="s">budgeted in the planner</div></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Your debts</h3>
      <table>
        <thead><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum</th></tr></thead>
        <tbody>${state.debts.map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${money(d.min)}</td></tr>`).join("")}</tbody>
      </table>
    </div>
    <div class="grid two" style="margin-top:14px">
      <div class="card">
        <h3>Snowball — smallest balance first</h3>
        <p>Pay off the $450 family loan first for a quick win, then roll its payment into the next debt.</p>
        <p><b>${result.snowball.months} months</b> to debt-free · interest <b>${money(result.snowball.interest)}</b></p>
        <div class="bar"><i style="width:${Math.round((1 - result.snowball.months / minOnly.snowball.months) * 100)}%"></i></div>
      </div>
      <div class="card">
        <h3>Avalanche — highest APR first</h3>
        <p>Attack the 26.9% store card, then the 22.9% credit card. Cheapest in interest, slower first win.</p>
        <p><b>${result.avalanche.months} months</b> to debt-free · interest <b>${money(result.avalanche.interest)}</b></p>
        <div class="bar"><i style="width:${Math.round((1 - result.avalanche.months / minOnly.avalanche.months) * 100)}%"></i></div>
      </div>
    </div>
    <div class="callout"><b>Minimums only?</b> Paying just the minimums takes <b>${minOnly.snowball.months} months</b> and costs <b>${money(minOnly.snowball.interest)}</b> in interest. The extra ${money(extra)}/month saves <b>${money(minOnly.snowball.interest - result.snowball.interest)}</b> and <b>${minOnly.snowball.months - result.snowball.months} months</b>.</div>`;
  wireReset();
}

// --- Bills --------------------------------------------------------------------

export function viewBills(app) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const today = 26; // example "today" for the demo month
  app.innerHTML = `
    <h1>Bill Reminders</h1>
    <p class="lede">Recurring costs for November. Tick a bill off when it is paid — the totals below follow. Example "today" is 26 November.</p>
    ${exampleNote()}
    <div class="grid">
      <div class="card stat"><div class="k">Still to pay</div><div class="v">${money(unpaidTotal)}</div><div class="s">${unpaid.length} bills left</div></div>
      <div class="card stat"><div class="k">Already paid</div><div class="v">${money(paidTotal)}</div><div class="s">${state.bills.length - unpaid.length} of ${state.bills.length} bills</div></div>
      <div class="card stat"><div class="k">Monthly recurring total</div><div class="v">${money(unpaidTotal + paidTotal)}</div><div class="s">every month, before groceries</div></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h3>November bills</h3>
      <table>
        <thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>
        <tbody>${state.bills.map((b) => {
          const overdue = !b.paid && b.due < today;
          return `<tr class="${overdue ? "spent" : ""}"><td>${esc(b.name)} <small>· ${esc(b.recurring)}</small></td><td class="num">${money(b.amount)}</td><td>${b.due} Nov</td><td>${b.paid ? '<span class="pill">Paid</span>' : overdue ? '<span class="pill red">Overdue</span>' : '<span class="pill amber">Due soon</span>'}</td><td><button class="ghost small" data-bill="${b.id}" type="button">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td></tr>`;
        }).join("")}</tbody>
      </table>
      <p class="muted">Tip: set every bill to auto-pay two days after payday, then check this page once a week instead of worrying daily.</p>
    </div>`;
  wireReset();
  app.querySelectorAll("[data-bill]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const b = state.bills.find((x) => x.id === btn.dataset.bill);
      if (b) setBillPaid(b.id, !b.paid);
      render();
    }));
}
