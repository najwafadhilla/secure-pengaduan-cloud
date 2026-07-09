# Draft Ringkas Laporan Teknis

## Judul

Audit Keamanan Aplikasi Web Pengaduan Masyarakat Berbasis Cloud Menggunakan Supabase dan OWASP ZAP

## 1. Latar Belakang

Layanan pengaduan masyarakat membutuhkan mekanisme keamanan karena mengelola data identitas pengguna, kronologi laporan, lokasi kejadian, status tindak lanjut, dan lampiran bukti. Risiko yang dapat muncul meliputi akses tidak sah, kebocoran data, penyalahgunaan akun, injeksi input, serta kesalahan konfigurasi cloud. Oleh karena itu, proyek ini membangun aplikasi pengaduan masyarakat berbasis cloud dengan kontrol keamanan dasar dan melakukan audit keamanan menggunakan OWASP ZAP.

## 2. Deskripsi Sistem

Sistem bernama SIPMAS Cloud Secure. Aplikasi menyediakan dua peran pengguna, yaitu masyarakat dan admin. Masyarakat dapat membuat pengaduan, mengunggah lampiran, dan memantau status. Admin dapat melihat semua pengaduan, memberi tanggapan, mengubah status, serta memantau audit log.

## 3. Arsitektur Cloud

```text
Browser User
   ↓
Netlify Hosting
   ↓
React + Vite Frontend
   ↓
Supabase Auth
   ↓
Supabase PostgreSQL + Row Level Security
   ↓
Supabase Storage + Audit Logs
```

## 4. Implementasi Keamanan

- Autentikasi pengguna menggunakan Supabase Auth.
- Otorisasi menggunakan Role-Based Access Control.
- Row Level Security pada tabel `profiles`, `complaints`, `responses`, dan `audit_logs`.
- Validasi input pada form register, login, dan pengaduan.
- Pembatasan jenis dan ukuran file lampiran.
- Security headers melalui `netlify.toml`.
- Audit log untuk aktivitas penting.

## 5. Pengujian Keamanan

Pengujian dilakukan menggunakan OWASP ZAP terhadap URL deployment Netlify. Pengujian meliputi passive scan, pemeriksaan security headers, pengujian form input, pemeriksaan akses role, serta dokumentasi risiko.

## 6. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Akses data antar pengguna | Kebocoran laporan | RLS dengan `auth.uid()` |
| Akses halaman admin oleh masyarakat | Penyalahgunaan fitur | Route guard dan policy admin |
| Input berbahaya | XSS/injeksi | Sanitasi input dan constraint database |
| Upload file berbahaya | Penyalahgunaan storage | MIME allowlist dan batas 5 MB |
| Header keamanan tidak lengkap | Clickjacking/XSS risk | HSTS, CSP, X-Frame-Options, nosniff |

## 7. Kesimpulan

Aplikasi SIPMAS Cloud Secure berhasil mengimplementasikan sistem pengaduan masyarakat berbasis cloud dengan kontrol keamanan dasar. Penggunaan Supabase Auth, RBAC, RLS, storage policy, audit log, dan security headers menunjukkan bahwa sistem cloud gratis dapat digunakan untuk membangun aplikasi yang aman secara konseptual dan dapat diuji menggunakan OWASP ZAP.
