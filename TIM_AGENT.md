# REXLOX — Tim Agent (Pipeline Produksi)

Peta kerja tim agent REXLOX. Setiap stasiun punya tugas, alat, dan syarat lolos. Persetujuan pemilik tetap wajib di titik bertanda 🔒.

```
        ┌──────────────── umpan balik ────────────────┐
        ▼                                             │
 [1 RISET] → [2 NASKAH] 🔒 → [3 AUDIO] 🔒 → [4 PRODUKSI] → [5 QC] → [6 UPLOAD] 🔒 → [7 ANALITIK]
                                                        ▲      │
                                                        └ gagal┘
```

## 1. Riset
- **Tugas:** cari video kompetitor luar negeri yang viral (≥1 juta views, atau breakout score tinggi), lalu ambil transkripnya.
- **Alat:** vidIQ (`outliers`, `trending_videos`, `channel_videos`, `video_transcript`).
- **Masukan:** daftar "hook menang" dan "hook dibuang" dari Analitik (§7).
- **Keluaran:** 3–5 ide, masing-masing berisi:
  - link sumber dan jumlah views
  - jenis hook
  - urutan beat
  - durasi dan jumlah part
- **Aturan:** ide dengan pola yang ada di daftar "dibuang" tidak boleh dipakai lagi.

## 2. Naskah (dikerjakan Claude) 🔒
- **Tugas:** tulis naskah sesuai [`NASKAH_RULES.md`](NASKAH_RULES.md) dengan meniru **cara**-nya: format, hook, urutan beat, tempo, twist, dan penutup.
- **Cek kemiripan dengan video sumber:**
  - **Struktur ≥ 90% mirip:** jenis hook, jumlah beat, posisi twist, durasi, jumlah part, jumlah potongan.
  - **Teks dan gambar < 30% sama:** dialog ditulis ulang, tokoh REXLOX, tanpa nama atau karakter kompetitor. Ini untuk menghindari "reused content" YouTube dan klaim hak cipta.
- **Keluaran:** naskah + pilihan suara. **Tunggu "kunci" dari pemilik.**

## 3. Audio 🔒
- **Tugas:** narasi ElevenLabs v4 dari naskah yang sudah dikunci.
- **Aturan:**
  - Sebutkan perkiraan kredit dan cek sisa kredit sebelum mulai. Kalau kredit habis, berhenti.
  - `narasi.mp3` tidak diubah setelah dikunci.
- **Keluaran:** `narasi.mp3`, `narasi.srt`, dan kunci SHA.

## 4. Produksi
- **Tugas:** scene 3D (three.js di Remotion), SFX sintetis di `make-bed.py`, panel komentar, lalu render MP4.
- **Aturan:**
  - Ikut `STYLE_3D.md`, bible §9, dan `SCENE_STYLE.md`.
  - Tanpa gambar AI.
  - SFX lebih pelan dari narasi.

## 5. QC
QC menilai dua hal: teknis dan kedekatan dengan kompetitor. Kalau gagal di salah satunya, video dikembalikan ke Produksi atau Naskah dengan catatan.

**Teknis (wajib lolos):**
- `visual-check` = 0 pelanggaran
- `cut-check` = "Tempo OK"
- `validate` OK (caption 1–3 kata, sinkron SRT)
- Pengecekan stills tiap shot: tidak ada frame kosong, gelap, atau tertutup benda

**Dibandingkan dengan video sumber:**

| Ukuran | Target |
|---|---|
| Durasi | ±15% dari sumber |
| Jumlah part/beat | sama atau ±1 |
| Hook (detik ke-0–3) | ada konflik atau pertanyaan dalam 3 detik pertama |
| Rata-rata potongan | ≤ 1,25 dtk (atau setara sumber) |
| Logika cerita | sebab-akibat jelas, tidak ada lompatan yang bikin bingung |
| Realisme | gerak halus, tidak ada benda melayang, skala ruangan cocok dengan karakter |

## 6. Upload 🔒
- **Tugas:** judul, deskripsi, tag, dan thumbnail (brief seperti `episodes/THUMBNAIL_*.md`), lalu upload ke **YouTube** dan **Facebook Page**.
- **Alat:** vidIQ publishing. Channel dan Page perlu disambungkan dulu.
- **Aturan:** draft dibuat dulu, lalu upload atau jadwalkan **setelah pemilik setuju.**

## 7. Analitik
- **Tugas:** baca performa setiap video pada jam ke-24, ke-48, dan hari ke-7. Dibandingkan dengan rata-rata channel di umur yang sama.
- **Data yang dibaca:**
  - views
  - retensi detik ke-3 (hook)
  - rata-rata ditonton (%)
  - swipe away
  - komentar
- **Keputusan dikirim ke Riset:**

| Hasil | Tindakan |
|---|---|
| **MENANG**: views ≥ 1,5× rata-rata atau retensi hook ≥ 70% | Hook dan pola masuk daftar **"hook menang"**. Boleh dipakai lagi atau dibuat lebih baik (variasi topik, twist lebih kuat). |
| **NORMAL** | Tidak ada perubahan. Catat saja. |
| **GAGAL**: views ≤ 0,5× rata-rata, atau tidak bergerak dalam 48 jam | Hook dan pola masuk daftar **"dibuang"**. Riset wajib mencari ide dengan pola lain. |

- **Catatan:** semua keputusan disimpan di [`ANALITIK_LOG.md`](ANALITIK_LOG.md) berisi episode, hook, angka, keputusan, dan alasannya. Riset membaca log ini sebelum mencari ide.

## Cara berjalan
- Pipeline dijalankan per episode oleh sesi Claude (bisa dipecah ke sub-agent atau tugas terjadwal, misalnya Analitik otomatis tiap hari).
- Di setiap 🔒 pipeline berhenti dan menunggu pemilik.
- Status setiap episode bisa ditampilkan di dashboard peta tim.
