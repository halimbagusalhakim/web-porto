import { Flow } from "@/components/Flow";
import { LoginForm } from "@/components/admin/LoginForm";
import { hasSupabase } from "@/lib/env";

// Halaman login boleh menunggu server, tidak perlu tampil instan.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { akses } = await searchParams;
  return (
    <main className="login">
      <div className="login-art"><Flow base={[36, 71, 235]} mid={[22, 42, 176]} tip={[74, 108, 255]} /></div>
      {hasSupabase ? (
        <LoginForm denied={akses === "ditolak"} />
      ) : (
        <div className="login-form">
          <h1>Sambungkan Supabase dulu</h1>
          <p>Panel admin butuh database buat nyimpen project. Langkah lengkapnya ada di README, singkatnya:</p>
          <ol>
            <li>Bikin project di Supabase.</li>
            <li>Jalankan isi <code>supabase/migrations</code>, lalu <code>supabase/seed.sql</code>, di SQL Editor.</li>
            <li>Tambah user lu di Authentication, lalu daftarkan sebagai admin.</li>
            <li>Isi URL dan publishable key di Environment Variables Vercel, lalu deploy ulang.</li>
          </ol>
        </div>
      )}
    </main>
  );
}
