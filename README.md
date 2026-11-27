# DompetKita — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/iwanr94/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/iwanr94/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKita adalah situs anggaran rumah tangga yang dibuat mandiri: dasbor keuangan,
perencana anggaran per kategori, pencatat pengeluaran, laporan tren 6 bulan, dan
pelacak tujuan menabung — semuanya dari file statis tanpa jaringan, dengan angka
contoh keluarga Indonesia (penghasilan Rp12.500.000/bulan, November 2026).

## Halaman

- **Beranda** — pemasukan, pengeluaran, sisa uang, target tabungan; donat pengeluaran per kategori; anggaran vs realisasi; transaksi terakhir.
- **Anggaran** — ubah anggaran tiap kategori (makanan, rumah, transport, utilitas, pendidikan, kesehatan, hiburan), simpan, sisa dihitung otomatis.
- **Catatan** — tambah / hapus pengeluaran, saring per kategori, cari deskripsi; tersimpan di localStorage.
- **Laporan** — tren pengeluaran Juni–November 2026 (grafik batang), rincian per kategori, saran hemat berdasarkan data.
- **Tujuan** — dana darurat, liburan keluarga, DP motor; tambah tabungan, buat tujuan baru.
- **Panduan** — metode 50/30/20 dengan angka keluarga ini, lima kebiasaan hemat, FAQ.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`app/` adalah file statis (HTML + CSS + modul ES, tanpa pustaka, tanpa jaringan)
yang dibuka di desktop Chrome maupun di ponsel. `main.ts` menyalin `app/` dan
`screenshots/` ke direktori output dan menulis `dossier.json` dengan pustaka
make.fun yang di-vendor.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards
