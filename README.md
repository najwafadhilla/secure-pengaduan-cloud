# SIPMAS Cloud Secure

SIPMAS Cloud Secure adalah aplikasi web pengaduan masyarakat berbasis cloud yang dibuat khusus untuk tugas Mata Kuliah Keamanan Informasi. Sistem ini menggunakan React + Vite untuk frontend, Supabase untuk autentikasi, database PostgreSQL, Row Level Security, storage lampiran, dan Netlify untuk deployment.

## Judul Proyek yang Direkomendasikan

**Audit Keamanan Aplikasi Web Pengaduan Masyarakat Berbasis Cloud Menggunakan Supabase dan OWASP ZAP**

## Fitur Utama

- Registrasi dan login pengguna menggunakan Supabase Auth.
- Role-Based Access Control: `citizen` dan `admin`.
- Masyarakat dapat membuat dan memantau pengaduan.
- Admin dapat melihat seluruh pengaduan, mengubah status, dan memberi tanggapan.
- Lampiran bukti disimpan pada Supabase Storage dengan validasi MIME dan ukuran file.
- Audit log untuk login, pembuatan pengaduan, update profil, dan respons admin.
- Security headers untuk Netlify: HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, dan Permissions-Policy.
- Siap diuji menggunakan OWASP ZAP.

## Stack Teknologi

- Frontend: React + Vite
- Database: Supabase PostgreSQL
- Authentication: Supabase Auth
- Storage: Supabase Storage
- Deployment: Netlify
- Security Testing: OWASP ZAP

## Struktur Folder

```text
secure-pengaduan-cloud/
├── docs/
│   ├── LAPORAN_RINGKAS.md
│   ├── VIDEO_DEMO_SCRIPT.md
│   └── ZAP_TEST_PLAN.md
├── public/
│   └── _headers
├── src/
│   ├── components/
│   ├── context/
│   ├── lib/
│   └── pages/
├── supabase/
│   └── schema.sql
├── .env.example
├── netlify.toml
├── package.json
└── README.md
```

## Cara Menjalankan Lokal

1. Install Node.js.
2. Buka folder project di VS Code.
3. Jalankan perintah:

```bash
npm install
```

4. Buat file `.env` dari `.env.example`:

```bash
cp .env.example .env
```

5. Isi variabel berikut:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

6. Jalankan aplikasi:

```bash
npm run dev
```

## Setup Supabase

1. Buat project Supabase baru.
2. Buka menu **SQL Editor**.
3. Jalankan file `supabase/schema.sql`.
4. Buka **Project Settings → API**.
5. Salin `Project URL` ke `VITE_SUPABASE_URL`.
6. Salin `anon public key` ke `VITE_SUPABASE_ANON_KEY`.
7. Untuk demo kelas, pada **Authentication → Providers → Email**, email confirmation dapat dinonaktifkan agar login lebih cepat.

## Membuat Akun Admin

1. Register akun melalui halaman `/register`.
2. Jalankan SQL berikut di Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'email-admin-kamu@example.com';
```

3. Logout lalu login ulang.
4. Menu **Panel Admin** dan **Audit Log** akan tampil.

## Deploy ke Netlify

1. Upload project ke GitHub.
2. Login ke Netlify.
3. Pilih **Add new site → Import an existing project**.
4. Pilih repository GitHub.
5. Build command: `npm run build`.
6. Publish directory: `dist`.
7. Tambahkan environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
8. Deploy.

## Pengujian OWASP ZAP

Gunakan URL hasil deploy Netlify sebagai target. Langkah pengujian ada di `docs/ZAP_TEST_PLAN.md`.

## Batasan Sistem

- Logging IP belum server-side karena aplikasi dibuat sebagai frontend cloud + Supabase.
- Audit log dicatat dari sisi aplikasi. Untuk produksi, logging idealnya diperkuat dengan Edge Function/server-side endpoint.
- 2FA/MFA belum diaktifkan secara default, tetapi dapat ditambahkan melalui fitur Supabase Auth.
