// Charts drawn by hand as SVG — no chart library, no network. Donut shows
// where the month's plan goes; bars compare planned vs spent per category.

export function donut(segments, size = 190) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = size / 2 - 14;
  const cx = size / 2, cy = size / 2;
  let angle = -Math.PI / 2;
  let arcs = "";
  for (const seg of segments) {
    const frac = seg.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    if (frac <= 0) continue;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    arcs += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${seg.color}"/>`;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="#fff"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Donut chart of planned spending by category">${arcs}${hole}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f1b2d">Planned</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="13" fill="#41546e">$${total.toLocaleString("en-US")}</text></svg>`;
}

export function planVsSpent(rows) {
  // rows: [{label, planned, spent, color}]
  const max = Math.max(1, ...rows.map((r) => Math.max(r.planned, r.spent)));
  return rows.map((r) => {
    const pw = Math.round((r.planned / max) * 100);
    const sw = Math.round((r.spent / max) * 100);
    const over = r.spent > r.planned;
    return `<div class="rowline" style="display:block">
      <div style="display:flex;justify-content:space-between"><span><span class="dot" style="background:${r.color}"></span>${r.label}</span><span><b>$${r.spent.toLocaleString("en-US")}</b> of $${r.planned.toLocaleString("en-US")} ${over ? '<span class="pill red">over</span>' : ""}</span></div>
      <div class="bar" style="margin:6px 0 2px"><i style="width:${pw}%;background:${r.color}"></i></div>
      <div class="bar" style="height:6px;margin:0 0 4px"><i style="width:${sw}%;background:${over ? "#b3362b" : "#0e7c6b"}"></i></div>
      <small>light bar = planned · dark bar = spent so far</small>
    </div>`;
  }).join("");
}

// Debt payoff: snowball (smallest balance first) and avalanche (highest APR
// first) payoff schedules for a fixed extra monthly payment.
export function payoffSchedule(debts, extraPerMonth) {
  const order = (list) => list.map((d) => ({ ...d }));
  const run = (sorted) => {
    const ds = order(sorted);
    let month = 0, totalInterest = 0, totalPaid = 0;
    const minSum = ds.reduce((s, d) => s + d.min, 0);
    const budget = minSum + Math.max(0, extraPerMonth);
    while (ds.some((d) => d.balance > 0.005) && month < 600) {
      month++;
      for (const d of ds) {
        if (d.balance <= 0) continue;
        const interest = (d.balance * d.apr) / 100 / 12;
        d.balance += interest;
        totalInterest += interest;
      }
      let spare = budget;
      for (const d of ds) {
        if (d.balance <= 0) continue;
        const pay = Math.min(d.balance, d.min, spare);
        d.balance -= pay; spare -= pay; totalPaid += pay;
      }
      // Snowball/avalanche: leftover budget rolls to the first unpaid debt.
      for (const d of ds) {
        if (spare <= 0) break;
        if (d.balance <= 0) continue;
        const pay = Math.min(d.balance, spare);
        d.balance -= pay; spare -= pay; totalPaid += pay;
      }
    }
    return { months: month, interest: Math.round(totalInterest), paid: Math.round(totalPaid) };
  };
  const snowball = run([...debts].sort((a, b) => a.balance - b.balance));
  const avalanche = run([...debts].sort((a, b) => b.apr - a.apr));
  return { snowball, avalanche };
}
