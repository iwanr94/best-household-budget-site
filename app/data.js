// DompetKita data: seed figures for one household (Keluarga Santoso, Jakarta),
// November 2026. All amounts are Indonesian Rupiah. State is kept in
// localStorage under DOMPETKITA_KEY; the seed is restored by the reset button.

export const MONTH = 'November 2026';
export const INCOME = 12500000;
export const INCOME_LINES = [
  { label: 'Gaji (Ayah)', amount: 10000000 },
  { label: 'Usaha sampingan (Ibu)', amount: 2500000 },
];

export const CATEGORIES = [
  { id: 'makanan', name: 'Makanan', budget: 3000000, color: '#0e7a5f' },
  { id: 'rumah', name: 'Rumah', budget: 2500000, color: '#2b6cb0' },
  { id: 'transport', name: 'Transport', budget: 1200000, color: '#d99000' },
  { id: 'utilitas', name: 'Utilitas', budget: 800000, color: '#6b46c1' },
  { id: 'pendidikan', name: 'Pendidikan', budget: 1000000, color: '#c05621' },
  { id: 'kesehatan', name: 'Kesehatan', budget: 500000, color: '#b3261e' },
  { id: 'hiburan', name: 'Hiburan', budget: 600000, color: '#0e7490' },
];

// Monthly spending, June–November 2026 (November is partial, through 26 Nov).
export const TREND = [
  { month: 'Jun', spent: 7950000 },
  { month: 'Jul', spent: 8420000 },
  { month: 'Agu', spent: 7680000 },
  { month: 'Sep', spent: 8050000 },
  { month: 'Okt', spent: 7910000 },
  { month: 'Nov', spent: 8175000 },
];

const SEED_TRANSACTIONS = [
  { id: 1, date: '2026-11-01', desc: 'Sewa rumah bulan November', cat: 'rumah', amount: 2000000 },
  { id: 2, date: '2026-11-01', desc: 'Belanja pasar minggu 1', cat: 'makanan', amount: 485000 },
  { id: 3, date: '2026-11-02', desc: 'Bensin motor + mobil', cat: 'transport', amount: 250000 },
  { id: 4, date: '2026-11-03', desc: 'Token listrik 200 kWh', cat: 'rumah', amount: 320000 },
  { id: 5, date: '2026-11-04', desc: 'SPP anak (2 anak)', cat: 'pendidikan', amount: 650000 },
  { id: 6, date: '2026-11-05', desc: 'Belanja supermarket', cat: 'makanan', amount: 612000 },
  { id: 7, date: '2026-11-06', desc: 'Internet rumah + TV kabel', cat: 'utilitas', amount: 389000 },
  { id: 8, date: '2026-11-07', desc: 'Ojek online (antar anak)', cat: 'transport', amount: 145000 },
  { id: 9, date: '2026-11-08', desc: 'Makan di luar (keluarga)', cat: 'makanan', amount: 278000 },
  { id: 10, date: '2026-11-09', desc: 'Pulsa + paket data', cat: 'utilitas', amount: 150000 },
  { id: 11, date: '2026-11-10', desc: 'Buku + alat tulis anak', cat: 'pendidikan', amount: 100000 },
  { id: 12, date: '2026-11-11', desc: 'Belanja pasar minggu 2', cat: 'makanan', amount: 430000 },
  { id: 13, date: '2026-11-12', desc: 'KRL + bus (kerja)', cat: 'transport', amount: 120000 },
  { id: 14, date: '2026-11-13', desc: 'Apotek (vitamin + obat)', cat: 'kesehatan', amount: 165000 },
  { id: 15, date: '2026-11-14', desc: 'Langganan streaming film', cat: 'hiburan', amount: 79000 },
  { id: 16, date: '2026-11-15', desc: 'Belanja supermarket', cat: 'makanan', amount: 298000 },
  { id: 17, date: '2026-11-16', desc: 'Air galon + gas LPG', cat: 'utilitas', amount: 81000 },
  { id: 18, date: '2026-11-17', desc: 'Tol + parkir', cat: 'transport', amount: 98000 },
  { id: 19, date: '2026-11-18', desc: 'Bioskop (2 tiket)', cat: 'hiburan', amount: 120000 },
  { id: 20, date: '2026-11-19', desc: 'Warteg + jajan anak', cat: 'makanan', amount: 86000 },
  { id: 21, date: '2026-11-20', desc: 'Periksa gigi (klinik)', cat: 'kesehatan', amount: 115000 },
  { id: 22, date: '2026-11-21', desc: 'Belanja pasar minggu 3', cat: 'makanan', amount: 512000 },
  { id: 23, date: '2026-11-22', desc: 'Bensin motor', cat: 'transport', amount: 150000 },
  { id: 24, date: '2026-11-23', desc: 'Les renang anak', cat: 'pendidikan', amount: 150000 },
  { id: 25, date: '2026-11-24', desc: 'Bermain di taman hiburan', cat: 'hiburan', amount: 211000 },
  { id: 26, date: '2026-11-25', desc: 'Ojek online (belanja)', cat: 'transport', amount: 87000 },
  { id: 27, date: '2026-11-26', desc: 'Sayur + buah pasar', cat: 'makanan', amount: 94000 },
];

const SEED_GOALS = [
  { id: 1, name: 'Dana darurat', target: 15000000, saved: 9250000, note: '6 bulan biaya hidup' },
  { id: 2, name: 'Liburan keluarga ke Yogyakarta', target: 5000000, saved: 2400000, note: 'Berangkat Juni 2027' },
  { id: 3, name: 'DP motor baru', target: 8000000, saved: 3100000, note: 'Ganti motor 2015' },
];

export const SEED = {
  transactions: SEED_TRANSACTIONS,
  goals: SEED_GOALS,
  budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
};

const KEY = 'dompetkita-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(SEED);
    const s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.goals)) return structuredClone(SEED);
    return s;
  } catch {
    return structuredClone(SEED);
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
  return structuredClone(SEED);
}

export function spentByCategory(state) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (out[t.cat] !== undefined) out[t.cat] += t.amount;
  }
  return out;
}

export function totalSpent(state) {
  return state.transactions.reduce((s, t) => s + t.amount, 0);
}

export function rupiah(n) {
  return 'Rp' + n.toLocaleString('id-ID');
}

export function fmtDate(iso) {
  const [, m, d] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${Number(d)} ${names[Number(m) - 1]} 2026`;
}
