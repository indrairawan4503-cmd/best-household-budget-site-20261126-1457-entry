// State: one in-memory store, saved to localStorage when it is available.
// The hosted version blocks cookies but localStorage is not a cookie; still,
// everything works from memory alone, so a fresh visit always shows the
// example household and every control works with no storage at all.
import { HOUSEHOLD, PLAN, TRANSACTIONS, GOALS, DEBTS, BILLS } from "./data.js";

const KEY = "zero-balance-v1";

function clone(x) { return JSON.parse(JSON.stringify(x)); }

function fresh() {
  return {
    household: clone(HOUSEHOLD),
    plan: clone(PLAN),
    transactions: clone(TRANSACTIONS),
    goals: clone(GOALS),
    debts: clone(DEBTS),
    bills: clone(BILLS),
    nextTxId: 100,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.plan)) return fresh();
    return parsed;
  } catch (_) {
    return fresh();
  }
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* memory only */ }
}

export function resetExample() {
  const f = fresh();
  Object.assign(state, f);
  save();
}

// --- derived numbers -------------------------------------------------------

export const money = (n) =>
  "$" + Math.round(n).toLocaleString("en-US");

export function totalIncome() {
  return state.household.income.reduce((s, r) => s + r.amount, 0);
}

export function totalPlanned() {
  return state.plan.reduce((s, c) => s + c.planned, 0);
}

export function leftToAssign() {
  return totalIncome() - totalPlanned();
}

export function spentByCategory(id) {
  return state.transactions
    .filter((t) => t.category === id)
    .reduce((s, t) => s + t.amount, 0);
}

export function totalSpent() {
  return state.transactions.reduce((s, t) => s + t.amount, 0);
}

export function categoryLabel(id) {
  const c = state.plan.find((p) => p.id === id);
  return c ? c.label : id;
}

export function categoryColor(id) {
  const c = state.plan.find((p) => p.id === id);
  return c ? c.color : "#5b6b80";
}

// --- mutations --------------------------------------------------------------

export function addTransaction(tx) {
  tx.id = state.nextTxId++;
  state.transactions.push(tx);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  save();
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save();
}

export function setPlanned(id, amount) {
  const c = state.plan.find((p) => p.id === id);
  if (c) c.planned = Math.max(0, Math.round(amount) || 0);
  save();
}

export function setIncome(index, amount) {
  const row = state.household.income[index];
  if (row) row.amount = Math.max(0, Math.round(amount) || 0);
  save();
}

export function addToGoal(id, amount) {
  const g = state.goals.find((x) => x.id === id);
  if (g) g.saved = Math.min(g.target, g.saved + Math.max(0, amount || 0));
  save();
}

export function setBillPaid(id, paid) {
  const b = state.bills.find((x) => x.id === id);
  if (b) b.paid = paid;
  save();
}
