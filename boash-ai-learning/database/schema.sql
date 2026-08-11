-- ============================================================
-- BOASH AI LEARNING — Skema Database Supabase (PostgreSQL)
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. USERS: profil dasar semua peran, terhubung ke auth.users bawaan Supabase
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  role text not null check (role in ('siswa', 'guru', 'admin')),
  created_at timestamptz default now()
);

-- 2. SISWA: data tambahan khusus siswa
create table siswa (
  id uuid primary key references users(id) on delete cascade,
  nis text unique,
  kelas text not null,
  jurusan text
);

-- 3. GURU: data tambahan khusus guru
create table guru (
  id uuid primary key references users(id) on delete cascade,
  mata_pelajaran text,
  kelas_diampu text[] -- daftar kelas yang diajar, cth: {'X KPR 1','X KPR 2'}
);

-- 4. MATERI: konten pembelajaran (bisa dibuat manual oleh guru atau AI)
create table materi (
  id uuid primary key default gen_random_uuid(),
  judul text not null unique,
  kelompok text not null, -- 'Informatika' | 'Pemrograman' | 'KKA / AI'
  konten jsonb not null,  -- {tujuan, penjelasan, contoh, latihan, rangkuman, refleksi}
  dibuat_oleh uuid references users(id),
  created_at timestamptz default now()
);

-- 5. PROGRESS_SISWA: pelacakan materi yang sudah/belum dipelajari
create table progress_siswa (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid references siswa(id) on delete cascade,
  materi_id uuid references materi(id) on delete cascade,
  status text default 'belum' check (status in ('belum', 'proses', 'selesai')),
  tanggal_selesai timestamptz,
  unique (siswa_id, materi_id)
);

-- 6. KUIS: kumpulan soal untuk satu materi
create table kuis (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  materi_id uuid references materi(id),
  dibuat_oleh uuid references users(id),
  created_at timestamptz default now()
);

-- 7. KUIS_SOAL: soal-soal di dalam satu kuis
create table kuis_soal (
  id uuid primary key default gen_random_uuid(),
  kuis_id uuid references kuis(id) on delete cascade,
  soal text not null,
  jenis text default 'pilihan_ganda', -- pilihan_ganda | benar_salah | isian | essay
  opsi jsonb,            -- array opsi jawaban (untuk pilihan ganda)
  kunci text not null,
  pembahasan text,
  tingkat_kesulitan text default 'sedang', -- mudah | sedang | sulit
  level_kognitif text     -- C1-C6
);

-- 8. HASIL_KUIS: nilai & jawaban siswa
create table hasil_kuis (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid references siswa(id) on delete cascade,
  kuis_id uuid references kuis(id) on delete cascade,
  nilai int not null,
  jawaban jsonb,
  evaluasi_ai text,
  created_at timestamptz default now()
);

-- 9. CHAT_HISTORY: riwayat percakapan dengan Guru AI
create table chat_history (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid references siswa(id) on delete cascade,
  pesan_user text not null,
  pesan_ai text not null,
  created_at timestamptz default now()
);

-- 10. GAMIFIKASI: XP, streak, badge per siswa
create table gamifikasi (
  siswa_id uuid primary key references siswa(id) on delete cascade,
  xp int default 0,
  streak int default 1,
  badges text[] default '{}',
  updated_at timestamptz default now()
);

-- 11. LKPD: hasil generate LKPD oleh guru
create table lkpd (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  mata_pelajaran text,
  kelas text,
  konten jsonb not null, -- {identitas, tujuan, petunjuk, stimulus, aktivitas, pertanyaan, kesimpulan, refleksi}
  dibuat_oleh uuid references users(id),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Siswa hanya boleh lihat/ubah datanya sendiri.
-- Guru hanya boleh lihat data kelas yang diampu.
-- Admin boleh lihat semua.
-- ============================================================

alter table users enable row level security;
alter table siswa enable row level security;
alter table progress_siswa enable row level security;
alter table hasil_kuis enable row level security;
alter table chat_history enable row level security;
alter table gamifikasi enable row level security;

-- USERS: setiap orang hanya bisa baca profilnya sendiri
create policy "Lihat profil sendiri" on users
  for select using (auth.uid() = id);

-- SISWA: siswa lihat data sendiri; guru lihat siswa di kelas yang diampu
create policy "Siswa lihat data sendiri" on siswa
  for select using (auth.uid() = id);

create policy "Guru lihat siswa kelasnya" on siswa
  for select using (
    exists (
      select 1 from guru
      where guru.id = auth.uid()
      and siswa.kelas = any(guru.kelas_diampu)
    )
  );

-- PROGRESS_SISWA: siswa kelola progress sendiri
create policy "Siswa kelola progress sendiri" on progress_siswa
  for all using (auth.uid() = siswa_id);

-- HASIL_KUIS: siswa lihat & tulis hasil sendiri
create policy "Siswa kelola hasil kuis sendiri" on hasil_kuis
  for all using (auth.uid() = siswa_id);

-- CHAT_HISTORY: siswa hanya akses chat sendiri
create policy "Siswa akses chat sendiri" on chat_history
  for all using (auth.uid() = siswa_id);

-- GAMIFIKASI: siswa lihat & update poin sendiri
create policy "Siswa kelola gamifikasi sendiri" on gamifikasi
  for all using (auth.uid() = siswa_id);

-- MATERI & KUIS: semua siswa yang login boleh baca (materi bersifat publik untuk siswa terautentikasi)
alter table materi enable row level security;
alter table kuis enable row level security;
alter table kuis_soal enable row level security;

create policy "Siswa login boleh baca materi" on materi
  for select using (auth.role() = 'authenticated');

create policy "Siswa login boleh baca kuis" on kuis
  for select using (auth.role() = 'authenticated');

create policy "Siswa login boleh baca soal" on kuis_soal
  for select using (auth.role() = 'authenticated');

-- Hanya guru/admin yang boleh membuat/mengubah materi & soal
create policy "Guru buat materi" on materi
  for insert with check (
    exists (select 1 from users where id = auth.uid() and role in ('guru','admin'))
  );

create policy "Guru buat kuis" on kuis
  for insert with check (
    exists (select 1 from users where id = auth.uid() and role in ('guru','admin'))
  );
