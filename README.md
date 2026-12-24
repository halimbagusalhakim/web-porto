# Portofolio

Web portofolio dengan panel admin buat nambah, ngubah, ngurutin, dan ngehapus project. Dibuat dengan Next.js dan Supabase.

## Pasang online

Semuanya dari browser. Kerjakan Supabase dulu, baru Vercel, karena web membaca isi database waktu dibangun.

### 1. Supabase

1. Bikin project di https://supabase.com.
2. Buka SQL Editor. Tempel isi `supabase/migrations/20261222000000_init.sql`, lalu jalankan.
3. Di query baru, tempel isi `supabase/seed.sql`, lalu jalankan. Ini mengisi profil dan 8 project.
4. Buka Authentication, Users, lalu tambah satu user pakai email dan password lu.
5. Matikan pendaftaran user baru di pengaturan Authentication.
6. Jadikan user itu administrator. Jalankan ini di SQL Editor, ganti emailnya:

   ```sql
   insert into private.admins (user_id)
   select id from auth.users where email = 'email-lu@contoh.com';
   ```

### 2. Vercel

1. Import repo ini di https://vercel.com.
2. Sebelum deploy, isi dua Environment Variables dari pengaturan API Keys di Supabase: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Jangan pakai secret key.
3. Deploy, lalu masuk lewat `/admin` di alamat web lu.

## Ubah isi web

Masuk ke `/admin`. Perubahan langsung tampil tanpa deploy ulang.

- **Project**: tambah, ubah, urutkan, sembunyikan, atau hapus. Isi Galeri bisa digeser di gambar utama project, boleh foto maupun video. Video opsional, MP4 atau WebM, paling besar 50 MB. Sebaiknya pendek dan sudah dikompres.
- **Profil**: nama, foto diri, kalimat pembuka, About Me, keahlian, Education, Experience, Contact, dan link. Foto diri paling pas kalau latarnya sudah dihapus, karena kepalanya sedikit keluar dari bingkai warna.

## Jalan di komputer sendiri

```
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa Supabase, web menampilkan isi dari `src/lib/content.ts`. Supaya tersambung, salin `.env.example` jadi `.env.local` lalu isi.
