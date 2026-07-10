# Setup Cepat SIPMAS Cloud Secure

## 1. Supabase
1. Buat project baru di Supabase.
2. Buka SQL Editor dan jalankan seluruh isi `supabase/schema.sql`.
3. Salin Project URL dan anon/public key dari Project Settings > API.
4. Salin `.env.example` menjadi `.env`, lalu isi:

```env
VITE_SUPABASE_URL=https://PROJECT-ID.supabase.co
VITE_SUPABASE_ANON_KEY=ANON_PUBLIC_KEY
```

## 2. Jalankan lokal

```bash
npm install
npm run dev
```

## 3. Buat admin
Register akun melalui aplikasi, kemudian jalankan:

```sql
update public.profiles
set role = 'admin'
where email = 'email-admin-kamu@example.com';
```

Logout dan login kembali.

## 4. Deploy Netlify
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`

## 5. Audit OWASP ZAP
Setelah situs online, gunakan URL Netlify sebagai target Automated Scan. Rencana pengujian tersedia di `docs/ZAP_TEST_PLAN.md`.
