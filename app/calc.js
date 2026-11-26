// Budget calculators: the 50/30/20 split and the emergency-fund target.
// Pure arithmetic on numbers the user types in — no stored state here.

export function fiftyThirtyTwenty(income) {
  return {
    needs: Math.round(income * 0.5),
    wants: Math.round(income * 0.3),
    savings: Math.round(income * 0.2),
  };
}

// Classify the plan's categories into needs / wants / savings so the user
// can see how their own plan compares with 50/30/20.
export function classifyPlan(plan) {
  const needsIds = new Set(["housing", "food", "transport", "utilities", "kids", "other"]);
  const wantsIds = new Set(["fun"]);
  const saveIds = new Set(["savings", "debt"]);
  const out = { needs: 0, wants: 0, savings: 0 };
  for (const c of plan) {
    if (needsIds.has(c.id)) out.needs += c.planned;
    else if (wantsIds.has(c.id)) out.wants += c.planned;
    else if (saveIds.has(c.id)) out.savings += c.planned;
  }
  return out;
}

// Months to reach an emergency fund of `months` x essential monthly spend,
// saving `perMonth` each month, starting from `alreadySaved`.
export function emergencyMonths(essentialMonthly, months, perMonth, alreadySaved) {
  const target = essentialMonthly * months;
  const remaining = Math.max(0, target - alreadySaved);
  if (remaining <= 0) return { target, remaining: 0, months: 0 };
  if (perMonth <= 0) return { target, remaining, months: Infinity };
  return { target, remaining, months: Math.ceil(remaining / perMonth) };
}
