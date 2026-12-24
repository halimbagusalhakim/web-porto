"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function LoginForm({ denied }: { denied: boolean }) {
  const [state, action, pending] = useActionState(signIn, {});
  const error = state.error ?? (denied ? "Akun itu belum terdaftar sebagai admin. Lihat bagian Supabase di README." : null);
  return (
    <form action={action} className="login-form">
      <h1>Masuk admin</h1>
      <label>Email<input id="email" name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input id="password" name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Sebentar..." : "Masuk"}</button>
    </form>
  );
}
