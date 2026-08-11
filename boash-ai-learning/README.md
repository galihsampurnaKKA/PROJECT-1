# BOASH AI LEARNING

Aplikasi pembelajaran berbasis AI untuk siswa kelas X SMK.
Stack: **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (PostgreSQL + Auth) + Claude API**, di-hosting di **Vercel**.

## Struktur Folder

```
boash-ai-learning/
├── app/
│   ├── login/page.tsx              # halaman login & daftar
│   ├── (student)/                  # halaman khusus siswa
│   │   ├── dashboard/page.tsx
│   │   ├── materi/
│   │   ├── ai-tutor/page.tsx
│   │   ├── kuis/
│   │   └── profil/
│   ├── (guru)/guru/dashboard/      # halaman khusus guru
│   ├── (admin)/admin/dashboard/    # halaman khusus admin
│   └── api/                        # "backend" — API Routes
│       ├── ai-tutor/route.ts       # chat dengan Guru AI
│       ├── generate-materi/route.ts
│       └── generate-soal/route.ts
├── lib/
│   ├── supabase/client.ts          # koneksi Supabase dari browser
│   ├── supabase/server.ts          # koneksi Supabase dari server
│   └── claude.ts                   # helper panggil Claude API
├── middleware.ts                   # proteksi route + role-based access
├── database/schema.sql             # skema lengkap + Row Level Security
└── .env.example
```

## 1. Instalasi

```bash
npm install
```

## 2. Membuat Database (Supabase)

1. Daftar gratis di https://supabase.com dan buat project baru.
2. Buka **SQL Editor** di dashboard Supabase.
3. Copy seluruh isi `database/schema.sql`, paste, lalu **Run**.
   Ini akan membuat semua tabel (users, siswa, materi, kuis, gamifikasi, dll) sekaligus aturan Row Level Security-nya.
4. Buka **Project Settings > API**, salin:
   - `Project URL`
   - `anon public key`
   - `service_role key` (rahasia, jangan disebar)

## 3. Memasukkan API Key dengan Aman

1. Copy `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Isi semua nilainya:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ANTHROPIC_API_KEY=...
   ```
3. Ambil `ANTHROPIC_API_KEY` dari https://console.anthropic.com.
4. **PENTING**: `.env.local` sudah masuk `.gitignore` — jangan pernah di-commit ke Git atau ditaruh di kode frontend. Semua panggilan ke Claude API hanya terjadi di `app/api/*` (server), tidak pernah langsung dari browser siswa.

## 4. Menjalankan Aplikasi (Lokal)

```bash
npm run dev
```

Buka http://localhost:3000 — akan otomatis diarahkan ke halaman login.

## 5. Testing

- Daftar akun siswa baru lewat tombol **"Daftar Akun Baru"** di halaman login.
- Untuk membuat akun guru/admin pertama kali, insert manual lewat Supabase Table Editor:
  ```sql
  insert into users (id, nama, role) values ('<uuid_dari_auth.users>', 'Nama Guru', 'guru');
  ```
- Coba fitur Guru AI di `/ai-tutor`, materi di `/materi`, kuis di `/kuis`.
- Cek Network tab di browser — pastikan tidak ada `ANTHROPIC_API_KEY` yang terlihat di request dari client (harus hanya lewat `/api/...`).

## 6. Deploy agar Bisa Diakses Siswa via HP

1. Push project ini ke GitHub.
2. Buka https://vercel.com, login dengan GitHub, klik **New Project**, pilih repo ini.
3. Di halaman **Environment Variables** saat setup, masukkan 4 variabel yang sama seperti di `.env.local`.
4. Klik **Deploy**. Setelah selesai, Vercel memberi URL publik (mis. `boash-ai-learning.vercel.app`).
5. Siswa tinggal buka URL itu dari browser HP — otomatis responsive (mobile-first).
6. (Opsional) Hubungkan domain sekolah sendiri di **Settings > Domains**.

## Catatan Biaya

- Supabase: gratis untuk skala sekolah (500MB DB, 50rb MAU). Project free tier di-pause jika 7 hari tanpa aktivitas.
- Vercel: gratis untuk hosting skala ini.
- Claude API: berbayar per token pemakaian — pantau penggunaan di console.anthropic.com.

## Yang Masih Perlu Dikembangkan

File ini adalah scaffold inti (auth, database, AI tutor, generate materi, generate soal).
Halaman kuis interaktif per-soal, dashboard guru/admin lengkap dengan CRUD, LKPD Generator UI,
dan gamifikasi otomatis (badge trigger) bisa dikembangkan mengikuti pola yang sama seperti
`app/(student)/ai-tutor/page.tsx` dan `app/api/generate-materi/route.ts`.
