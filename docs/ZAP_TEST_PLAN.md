# Rencana Pengujian OWASP ZAP

## Tujuan Pengujian

Pengujian dilakukan untuk mengidentifikasi risiko keamanan pada aplikasi SIPMAS Cloud Secure yang di-host di Netlify dan menggunakan Supabase sebagai layanan cloud database, autentikasi, dan storage.

## Target Pengujian

- URL produksi Netlify: `https://nama-project.netlify.app`
- Halaman publik: `/login`, `/register`
- Halaman setelah login: `/`, `/pengaduan/baru`, `/security`, `/profil`
- Halaman admin: `/admin`, `/audit-log`

## Skenario Pengujian

### 1. Passive Scan

1. Buka OWASP ZAP.
2. Masukkan URL Netlify pada Quick Start.
3. Jalankan Automated Scan dengan mode aman terlebih dahulu.
4. Dokumentasikan alert yang muncul.

### 2. Pemeriksaan Security Headers

Periksa apakah header berikut terbaca:

- Strict-Transport-Security
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

### 3. Pengujian Form Login dan Register

Uji input berikut secara etis pada aplikasi milik sendiri:

```text
' OR '1'='1
<script>alert(1)</script>
admin@example.com
```

Indikator yang diamati:

- Apakah input berbahaya dieksekusi sebagai script.
- Apakah pesan error membuka informasi sensitif.
- Apakah session tetap aman setelah logout.

### 4. Pengujian Form Pengaduan

Uji field judul dan deskripsi dengan karakter khusus. Pastikan aplikasi tidak menampilkan script sebagai kode aktif dan database tetap menolak data yang tidak memenuhi constraint.

### 5. Pengujian Akses Role

Gunakan akun masyarakat dan akses URL berikut secara manual:

```text
/admin
/audit-log
```

Ekspektasi:

- Akun masyarakat diarahkan kembali ke dashboard.
- Data admin tidak dapat dibaca karena dibatasi oleh Route Guard dan RLS Supabase.

## Format Tabel Hasil Pengujian

| No | Komponen | Temuan ZAP | Risiko | Bukti Screenshot | Mitigasi |
|---|---|---|---|---|---|
| 1 | Security Headers | Contoh: CSP aktif | Rendah | Screenshot | Pertahankan konfigurasi header |
| 2 | Login | Contoh: tidak ditemukan SQLi | Rendah | Screenshot | Gunakan Supabase Auth dan RLS |
| 3 | Form Pengaduan | Contoh: input divalidasi | Rendah/Sedang | Screenshot | Validasi client dan constraint DB |

## Catatan Etis

Pengujian hanya dilakukan pada aplikasi milik sendiri dan URL deployment pribadi. Jangan melakukan active scan pada sistem pihak lain tanpa izin tertulis.
