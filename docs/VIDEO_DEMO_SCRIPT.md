# Naskah Demo Video 7–10 Menit

## 1. Pembukaan

Perkenalkan judul proyek: **Audit Keamanan Aplikasi Web Pengaduan Masyarakat Berbasis Cloud Menggunakan Supabase dan OWASP ZAP**.

Jelaskan bahwa aplikasi dibuat untuk memenuhi tugas Keamanan Informasi dengan tema perancangan dan implementasi sistem aman berbasis cloud.

## 2. Arsitektur Sistem

Tampilkan diagram sederhana:

```text
User Browser → Netlify Frontend → Supabase Auth → Supabase PostgreSQL + RLS → Supabase Storage
                                      ↓
                                  Audit Log
```

Jelaskan komponen:

- Netlify sebagai hosting frontend.
- Supabase Auth untuk login dan register.
- Supabase PostgreSQL sebagai database cloud.
- RLS untuk pembatasan akses data.
- Supabase Storage untuk lampiran bukti.

## 3. Demo Akun Masyarakat

1. Login sebagai masyarakat.
2. Buka dashboard.
3. Buat pengaduan baru.
4. Upload lampiran bukti.
5. Lihat detail dan status pengaduan.

## 4. Demo Akun Admin

1. Login sebagai admin.
2. Buka panel admin.
3. Lihat seluruh pengaduan.
4. Buka detail pengaduan.
5. Ubah status dan beri tanggapan.
6. Buka audit log.

## 5. Demo Keamanan

Tampilkan:

- File `netlify.toml` untuk security headers.
- File `supabase/schema.sql` untuk RLS policies.
- Halaman Security Center.
- Hasil OWASP ZAP.

## 6. Kesimpulan

Sampaikan bahwa sistem menerapkan keamanan dasar berupa autentikasi, otorisasi berbasis role, RLS database, validasi input, pembatasan upload file, audit log, dan security headers. Hasil pengujian OWASP ZAP digunakan sebagai dasar analisis risiko dan mitigasi.
