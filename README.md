# Portofolio

Web portofolio dengan panel admin buat nambah, ngubah, ngurutin, dan ngehapus project. Dibuat dengan Next.js dan Supabase.

## Jalan di komputer sendiri

```
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa Supabase, web menampilkan isi dari `src/lib/content.ts`.

## Sambungin Supabase

1. Bikin project di https://supabase.com.
2. Buka SQL Editor, tempel isi file di `supabase/migrations`, lalu jalankan.
3. Buka Authentication, Users, lalu tambah satu user pakai email dan password lu. Matikan pendaftaran user baru di pengaturan Authentication.
4. Jadikan user itu admin. Jalankan ini di SQL Editor, ganti emailnya:

   ```sql
   insert into private.admins (user_id)
   select id from auth.users where email = 'email-lu@contoh.com';
   ```

5. Salin `.env.example` jadi `.env.local`, lalu isi URL dan publishable key dari Supabase.
6. Nyalakan ulang server, lalu masuk lewat `/admin`.

## Taruh di Vercel

Hubungkan repo ini ke Vercel, isi dua variabel yang sama dengan `.env.local`, lalu deploy.

## Ganti foto

Foto ada di `public/img/foto.webp`. Pakai foto yang latarnya sudah dihapus (transparan), karena kepalanya sedikit keluar dari bingkai warna. Kalau fotonya belum berubah, ganti juga nama filenya di `src/components/Hero.tsx`.
