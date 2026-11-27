// DompetKita app: hash router + rendering + interactions.
// All state lives in localStorage (see data.js); nothing leaves the browser.

import {
  MONTH, INCOME, INCOME_LINES, CATEGORIES, TREND,
  loadState, saveState, resetState, spentByCategory, totalSpent, rupiah, fmtDate,
} from './data.js';
import { donutChart, barChart, budgetRows } from './charts.js';

let state = loadState();
const view = document.getElementById('view');
const nav = document.getElementById('nav');
const SAVING_TARGET = 2000000;

function catName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}
function catColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#888';
}
function spent() { return spentByCategory(state); }
function remaining() { return INCOME - totalSpent(state); }

function kpi(label, value, sub, warn) {
  return `<div class="kpi"><div class="lbl">${label}</div><div class="val${warn ? ' warn' : ''}">${value}</div><div class="sub">${sub}</div></div>`;
}

function pageHome() {
  const s = spent();
  const total = totalSpent(state);
  const slices = CATEGORIES.map((c) => ({ name: c.name, value: s[c.id], color: c.color }));
  const rows = CATEGORIES.map((c) => ({ name: c.name, budget: state.budgets[c.id], spent: s[c.id] }));
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return `<h1>Ringkasan Keuangan Keluarga</h1>
  <p class="lede">Ringkasan keuangan Keluarga Santoso untuk ${MONTH}. Semua angka dari catatan transaksi bulan ini.</p>
  <div class="grid">
    ${kpi('Pemasukan', rupiah(INCOME), 'Gaji + usaha sampingan')}
    ${kpi('Pengeluaran', rupiah(total), `${state.transactions.length} transaksi tercatat`)}
    ${kpi('Sisa uang', rupiah(remaining()), 'Pemasukan − pengeluaran', remaining() < 0)}
    ${kpi('Target tabungan', rupiah(SAVING_TARGET), 'Disisihkan tiap awal bulan')}
  </div>
  <div class="two">
    <section class="card"><h2>Pengeluaran per kategori</h2>${donutChart(slices)}</section>
    <section class="card"><h2>Anggaran vs realisasi</h2>
      <table><thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Terpakai</th><th style="width:28%"></th><th class="num">Status</th></tr></thead>
      <tbody>${budgetRows(rows)}</tbody></table>
      <p class="legend">Total anggaran belanja <b>${rupiah(CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0))}</b> dari pemasukan ${rupiah(INCOME)}.</p>
    </section>
  </div>
  <section class="card"><h2>Transaksi terakhir</h2>
    <table><thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>
    ${recent.map((t) => `<tr><td>${fmtDate(t.date)}</td><td>${t.desc}</td><td>${catName(t.cat)}</td><td class="num">${rupiah(t.amount)}</td></tr>`).join('')}
    </tbody></table>
    <p><a href="#/catatan">Lihat semua catatan →</a></p>
  </section>`;
}

function pageBudget() {
  const s = spent();
  const totalBudget = CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0);
  return `<h1>Perencana Anggaran</h1>
  <p class="lede">Atur anggaran tiap kategori untuk ${MONTH}. Ubah angkanya lalu simpan — sisa dihitung otomatis dari catatan transaksi.</p>
  <section class="card"><h2>Anggaran bulanan</h2>
    <form id="budgetForm"><table><thead><tr><th>Kategori</th><th class="num">Anggaran (Rp)</th><th class="num">Terpakai</th><th class="num">Sisa</th><th style="width:28%"></th></tr></thead><tbody>
    ${CATEGORIES.map((c) => {
      const left = state.budgets[c.id] - s[c.id];
      const pct = state.budgets[c.id] > 0 ? Math.min(100, Math.round((s[c.id] / state.budgets[c.id]) * 100)) : 0;
      return `<tr><td>${c.name}</td>
        <td class="num"><input type="number" min="0" step="50000" name="b_${c.id}" value="${state.budgets[c.id]}" style="width:130px;text-align:right"></td>
        <td class="num">${rupiah(s[c.id])}</td>
        <td class="num">${rupiah(left)}</td>
        <td><div class="bar"><i class="${pct >= 100 ? 'over' : pct >= 85 ? 'near' : ''}" style="width:${pct}%"></i></div></td></tr>`;
    }).join('')}
    </tbody></table>
    <p style="margin-top:12px"><button type="submit">Simpan anggaran</button>
    <span class="legend" id="budgetMsg"></span></p></form>
    <p class="legend">Total anggaran belanja <b>${rupiah(totalBudget)}</b> + target tabungan <b>${rupiah(SAVING_TARGET)}</b> = <b>${rupiah(totalBudget + SAVING_TARGET)}</b> dari pemasukan ${rupiah(INCOME)} — sisa buffer <b>${rupiah(INCOME - totalBudget - SAVING_TARGET)}</b>.</p>
  </section>
  <section class="card"><h2>Pemasukan bulan ini</h2>
    <table><thead><tr><th>Sumber</th><th class="num">Jumlah</th></tr></thead><tbody>
    ${INCOME_LINES.map((l) => `<tr><td>${l.label}</td><td class="num">${rupiah(l.amount)}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td class="num"><b>${rupiah(INCOME)}</b></td></tr>
    </tbody></table></section>`;
}

function pageLog() {
  const cats = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  return `<h1>Catatan Pengeluaran</h1>
  <p class="lede">Semua pengeluaran ${MONTH}. Tambah transaksi baru, cari, saring per kategori, atau hapus yang salah catat.</p>
  <section class="card"><h2>Tambah pengeluaran</h2>
    <form class="add" id="addForm">
      <span><label>Tanggal<input type="date" name="date" value="2026-11-27" required></label></span>
      <span><label>Deskripsi<input type="text" name="desc" placeholder="cth: Belanja pasar" required maxlength="80"></label></span>
      <span><label>Kategori<select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label></span>
      <span><label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="50000" required></label></span>
      <button type="submit">Tambah</button>
    </form></section>
  <section class="card"><h2>Daftar transaksi (${cats.length})</h2>
    <div class="tools">
      <select id="filterCat"><option value="">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <input id="filterText" type="search" placeholder="Cari deskripsi…">
    </div>
    <table><thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody id="logBody">
    ${cats.map((t) => `<tr data-cat="${t.cat}" data-desc="${t.desc.toLowerCase()}"><td>${fmtDate(t.date)}</td><td>${t.desc}</td><td>${catName(t.cat)}</td><td class="num">${rupiah(t.amount)}</td><td><button class="danger" data-del="${t.id}" type="button">Hapus</button></td></tr>`).join('')}
    </tbody></table>
    <p class="legend">Total bulan ini: <b id="logTotal">${rupiah(totalSpent(state))}</b></p>
  </section>`;
}

function pageReport() {
  const s = spent();
  const total = totalSpent(state);
  const avg = Math.round(TREND.slice(0, 5).reduce((a, p) => a + p.spent, 0) / 5);
  const tips = CATEGORIES.map((c) => {
    const pct = state.budgets[c.id] > 0 ? Math.round((s[c.id] / state.budgets[c.id]) * 100) : 0;
    if (pct >= 100) return `<li><b>${c.name} sudah ${pct}%</b> dari anggaran — bulan ini lewat ${rupiah(s[c.id] - state.budgets[c.id])}. Pangkas belanja non-esensial sampai akhir bulan.</li>`;
    if (pct >= 85) return `<li><b>${c.name} sudah ${pct}%</b> dari anggaran. Sisa ${rupiah(state.budgets[c.id] - s[c.id])} untuk 4 hari ke depan — tahan dulu yang bisa ditunda.</li>`;
    return `<li><b>${c.name} baru ${pct}%</b> dari anggaran. Masih ada ${rupiah(state.budgets[c.id] - s[c.id])} — aman.</li>`;
  }).join('');
  return `<h1>Laporan Bulanan</h1>
  <p class="lede">Tren pengeluaran Juni–November 2026 dan rincian per kategori. November tercatat sampai 26 November.</p>
  <section class="card"><h2>Tren pengeluaran 6 bulan</h2>
    ${barChart(TREND.map((p) => ({ label: p.month, value: p.spent, color: p.month === 'Nov' ? '#0e7a5f' : '#9db8ad' })))}
    <p class="legend">Rata-rata Juni–Oktober: <b>${rupiah(avg)}</b> per bulan. November (s.d. 26 Nov): <b>${rupiah(TREND[5].spent)}</b> — sedikit di atas rata-rata, dan bulan belum berakhir.</p>
  </section>
  <section class="card"><h2>Rincian per kategori</h2>
    <table><thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Pangsa</th><th class="num">Anggaran</th></tr></thead><tbody>
    ${CATEGORIES.map((c) => `<tr><td>${c.name}</td><td class="num">${rupiah(s[c.id])}</td><td class="num">${Math.round((s[c.id] / total) * 100)}%</td><td class="num">${rupiah(state.budgets[c.id])}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td class="num"><b>${rupiah(total)}</b></td><td class="num"><b>100%</b></td><td class="num"><b>${rupiah(CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0))}</b></td></tr>
    </tbody></table></section>
  <section class="card"><h2>Yang bisa dilakukan minggu ini</h2><ul class="tips">${tips}</ul></section>`;
}

function pageGoals() {
  return `<h1>Tujuan Menabung</h1>
  <p class="lede">Tiga tujuan keluarga. Tambahkan tabungan ke tiap tujuan — progres tersimpan di peramban Anda.</p>
  ${state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<section class="card goal"><div class="row"><span>${g.name}</span><span>${rupiah(g.saved)} / ${rupiah(g.target)}</span></div>
    <p class="legend">${g.note} — kurang ${rupiah(g.target - g.saved)} lagi (${pct}%).</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <form class="add" data-goal="${g.id}" style="margin-top:10px;grid-template-columns:1fr auto">
      <span><label>Tambah tabungan (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label></span>
      <button type="submit">Simpan</button>
    </form></section>`;
  }).join('')}
  <section class="card"><h2>Tambah tujuan baru</h2>
    <form class="add" id="goalForm">
      <span><label>Nama tujuan<input type="text" name="name" placeholder="cth: Renovasi dapur" required maxlength="60"></label></span>
      <span><label>Target (Rp)<input type="number" name="target" min="100000" step="100000" placeholder="3000000" required></label></span>
      <span><label>Sudah terkumpul (Rp)<input type="number" name="saved" min="0" step="100000" value="0"></label></span>
      <span></span>
      <button type="submit">Buat tujuan</button>
    </form></section>`;
}

function pageGuide() {
  return `<h1>Panduan Anggaran Rumah Tangga</h1>
  <p class="lede">Cara keluarga ini mengatur uang — metode 50/30/20 yang disesuaikan dengan penghasilan Rp12.500.000/bulan.</p>
  <section class="card"><h2>Metode 50 / 30 / 20</h2>
    <table><thead><tr><th>Kelompok</th><th class="num">Patokan</th><th class="num">Keluarga ini</th><th>Isinya</th></tr></thead><tbody>
    <tr><td>Kebutuhan</td><td class="num">50% · ${rupiah(6250000)}</td><td class="num">${rupiah(6800000)} (54%)</td><td>Makanan, rumah, transport, utilitas</td></tr>
    <tr><td>Keinginan</td><td class="num">30% · ${rupiah(3750000)}</td><td class="num">${rupiah(2100000)} (17%)</td><td>Hiburan, makan di luar, langganan</td></tr>
    <tr><td>Tabungan &amp; utang</td><td class="num">20% · ${rupiah(2500000)}</td><td class="num">${rupiah(3600000)} (29%)</td><td>Dana darurat, liburan, DP motor, pendidikan</td></tr>
    </tbody></table>
    <p class="legend">Keluarga ini menabung di atas patokan (29%) karena cicilan rumah sudah lunas dan anak masih kecil — sesuaikan dengan kondisi Anda.</p>
  </section>
  <section class="card"><h2>Lima kebiasaan yang paling menghemat</h2>
    <ul class="tips">
      <li><b>Belanja pasar 3x seminggu dengan daftar.</b> Belanja tanpa daftar di keluarga ini pernah menambah Rp400.000/bulan untuk barang yang akhirnya tidak terpakai.</li>
      <li><b>Masak 5 hari, jajan 2 hari.</b> Sekali makan di luar untuk 4 orang sekitar Rp278.000 — sama dengan 3 hari belanja pasar.</li>
      <li><b>Bayar tagihan di awal bulan.</b> Sewa, listrik, internet dan SPP dibayar tanggal 1–7 supaya sisa uang terlihat jelas.</li>
      <li><b>Satu rekening khusus tabungan.</b> Rp2.000.000 dipindah otomatis tiap gajian; yang tidak terlihat tidak terbelanjakan.</li>
      <li><b>Cek catatan tiap Minggu malam.</b> 10 menit melihat tabel di halaman Catatan cukup untuk tahu kategori mana yang hampir habis.</li>
    </ul></section>
  <section class="card"><h2>Pertanyaan yang sering ditanyakan</h2>
    <p><b>Apakah data saya dikirim ke server?</b><br>Tidak. Semua catatan tersimpan di localStorage peramban Anda. Hapus data peramban = data hilang; tombol “Kembalikan data contoh” di bawah mengembalikan angka contoh.</p>
    <p><b>Kenapa November belum genap sebulan?</b><br>Catatan terakhir 26 November 2026. Total bulan ini akan berubah saat transaksi baru ditambahkan.</p>
  </section>`;
}

const PAGES = { '': pageHome, anggaran: pageBudget, catatan: pageLog, laporan: pageReport, tujuan: pageGoals, panduan: pageGuide };

function render() {
  const route = (location.hash || '#/').replace(/^#\//, '');
  const fn = PAGES[route] || pageHome;
  view.innerHTML = fn();
  document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  wire(route);
}

function wire(route) {
  if (route === 'anggaran') {
    document.getElementById('budgetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      for (const c of CATEGORIES) {
        const v = Number(new FormData(e.target).get('b_' + c.id));
        if (Number.isFinite(v) && v >= 0) state.budgets[c.id] = Math.round(v);
      }
      saveState(state);
      render();
      document.getElementById('budgetMsg').textContent = 'Tersimpan.';
    });
  }
  if (route === 'catatan') {
    document.getElementById('addForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount = Number(fd.get('amount'));
      const desc = String(fd.get('desc')).trim();
      if (!desc || !Number.isFinite(amount) || amount <= 0) return;
      const id = state.transactions.reduce((m, t) => Math.max(m, t.id), 0) + 1;
      state.transactions.push({ id, date: String(fd.get('date')), desc, cat: String(fd.get('cat')), amount: Math.round(amount) });
      saveState(state);
      render();
    });
    const applyFilter = () => {
      const cat = document.getElementById('filterCat').value;
      const q = document.getElementById('filterText').value.trim().toLowerCase();
      let visible = 0;
      let sum = 0;
      document.querySelectorAll('#logBody tr').forEach((tr) => {
        const ok = (!cat || tr.dataset.cat === cat) && (!q || tr.dataset.desc.includes(q));
        tr.style.display = ok ? '' : 'none';
        if (ok) {
          visible++;
          sum += Number(tr.querySelector('td.num').textContent.replace(/[^\d]/g, ''));
        }
      });
      document.getElementById('logTotal').textContent = `${rupiah(sum)} (${visible} transaksi)`;
    };
    document.getElementById('filterCat').addEventListener('change', applyFilter);
    document.getElementById('filterText').addEventListener('input', applyFilter);
    document.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== Number(b.dataset.del));
      saveState(state);
      render();
    }));
  }
  if (route === 'tujuan') {
    document.querySelectorAll('[data-goal]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(new FormData(e.target).get('amount'));
      const g = state.goals.find((x) => x.id === Number(f.dataset.goal));
      if (g && Number.isFinite(amount) && amount > 0) {
        g.saved += Math.round(amount);
        saveState(state);
        render();
      }
    }));
    document.getElementById('goalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const target = Number(fd.get('target'));
      const saved = Number(fd.get('saved')) || 0;
      const name = String(fd.get('name')).trim();
      if (!name || !Number.isFinite(target) || target <= 0) return;
      const id = state.goals.reduce((m, g) => Math.max(m, g.id), 0) + 1;
      state.goals.push({ id, name, target: Math.round(target), saved: Math.round(saved), note: 'Tujuan baru' });
      saveState(state);
      render();
    });
  }
}

document.getElementById('resetBtn').addEventListener('click', () => {
  state = resetState();
  saveState(state);
  render();
});

window.addEventListener('hashchange', render);
render();
