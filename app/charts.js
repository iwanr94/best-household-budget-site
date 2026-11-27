// DompetKita charts: hand-drawn SVG, no library, no network.
// Rule learned from the sibling entry: every y-domain gets padding on both
// ends so no point is clipped and every value label sits inside the plot.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function short(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + n;
}

// Donut of spending by category. Centre shows the total.
export function donutChart(slices) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  let rings = '';
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    rings += `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${(frac * C).toFixed(1)} ${(C - frac * C).toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}" />`;
    offset += frac;
  }
  const legend = slices
    .map((s) => `<div class="legend"><b style="color:${s.color}">●</b> ${esc(s.name)} — <b>${short(s.value)}</b> (${Math.round((s.value / total) * 100)}%)</div>`)
    .join('');
  return `<div class="donutwrap" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
    <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Donat pengeluaran per kategori">
      <circle cx="90" cy="90" r="${R}" fill="none" stroke="#eef2ef" stroke-width="26" />
      ${rings}
      <text x="90" y="86" text-anchor="middle" font-size="13" fill="#5c6f67">Total</text>
      <text x="90" y="106" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2b26">${short(total)}</text>
    </svg>
    <div>${legend}</div>
  </div>`;
}

// Vertical bar chart of monthly spending. Y-domain: min 0, max padded 12%
// above the largest value so the tallest bar's label never clips.
export function barChart(points) {
  const W = 640;
  const H = 260;
  const padL = 64;
  const padB = 30;
  const padT = 26;
  const maxV = Math.max(...points.map((p) => p.value));
  const top = maxV * 1.12;
  const plotW = W - padL - 12;
  const plotH = H - padT - padB;
  const slot = plotW / points.length;
  const bw = Math.min(56, slot * 0.62);
  const y = (v) => padT + plotH - (v / top) * plotH;
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = (top * g) / 4;
    const gy = y(v);
    grid += `<line x1="${padL}" y1="${gy}" x2="${W - 12}" y2="${gy}" stroke="#e7efeb" />`;
    grid += `<text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5c6f67">${short(v)}</text>`;
  }
  let bars = '';
  points.forEach((p, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const by = y(p.value);
    bars += `<rect x="${x.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${(padT + plotH - by).toFixed(1)}" rx="4" fill="${p.color || '#0e7a5f'}" />`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2b26">${short(p.value)}</text>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(padT + plotH + 18).toFixed(1)}" text-anchor="middle" font-size="12" fill="#5c6f67">${esc(p.label)}</text>`;
  });
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik batang pengeluaran bulanan">${grid}${bars}</svg>`;
}

// Budget vs actual: horizontal bars. Each row shows the budget as a track,
// the spent amount as a fill, and the numbers as text (no SVG clipping risk).
export function budgetRows(rows) {
  return rows
    .map((r) => {
      const pct = r.budget > 0 ? Math.min(100, Math.round((r.spent / r.budget) * 100)) : 0;
      const cls = pct >= 100 ? 'over' : pct >= 85 ? 'near' : '';
      const status = pct >= 100 ? 'Lewat anggaran' : pct >= 85 ? 'Hampir habis' : 'Aman';
      return `<tr>
        <td>${esc(r.name)}</td>
        <td class="num">${short(r.budget)}</td>
        <td class="num">${short(r.spent)}</td>
        <td><div class="bar"><i class="${cls}" style="width:${pct}%"></i></div></td>
        <td class="num"><span class="pill ${pct >= 100 ? 'over' : ''}">${pct}% · ${status}</span></td>
      </tr>`;
    })
    .join('');
}
