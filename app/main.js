// Router: hash routes, one view per section. Re-renders on hash change so
// every link in the nav lands on a working page.
import { viewHome, viewPlanner, viewLedger, viewGoals, viewDebt, viewBills } from "./views.js";

const app = document.getElementById("app");

const ROUTES = {
  "": viewHome,
  planner: viewPlanner,
  ledger: viewLedger,
  goals: viewGoals,
  debt: viewDebt,
  bills: viewBills,
};

export function render() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, qs] = raw.split("?");
  const view = ROUTES[path] || viewHome;
  const query = new URLSearchParams(qs || "");
  view(app, query);
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const key = a.dataset.nav;
    a.classList.toggle("active", (path === "" && key === "home") || path === key);
  });
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
