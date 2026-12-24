"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/env";
import { BUCKET, isOwnImage, pathOf } from "@/lib/storage";
import { createClient, requireAdmin } from "@/lib/supabase/server";
import type { Entry } from "@/lib/types";

export type FormState = { error?: string; ok?: string };

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const list = (f: FormData, k: string) => [...new Set(text(f, k).split(",").map((s) => s.trim()).filter(Boolean))];
const isHttp = (u: string) => /^https?:\/\//i.test(u) && URL.canParse(u);
const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const entries = (f: FormData, k: "education" | "experience"): Entry[] => {
  const col = (c: keyof Entry) => f.getAll(`${k}_${c}`).map((v) => String(v).trim());
  const [title, place, period, body] = [col("title"), col("place"), col("period"), col("text")];
  return title
    .map((t, i) => ({ title: t, place: place[i] ?? "", period: period[i] ?? "", text: body[i] ?? "" }))
    .filter((e) => e.title || e.place || e.period || e.text);
};

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!hasSupabase) return { error: "Supabase belum disambungkan." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: text(form, "email"), password: String(form.get("password") ?? "") });
  if (error) {
    return { error: error.code === "invalid_credentials" ? "Email atau password salah." : `Belum bisa masuk: ${error.message}` };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveProject(id: number | null, form: FormData): Promise<FormState> {
  const supabase = await requireAdmin();

  const title = text(form, "title");
  const slug = slugify(text(form, "slug") || title);
  const yearText = text(form, "year");
  const year = yearText ? Number(yearText) : null;
  const live_url = text(form, "live_url") || null;
  const repo_url = text(form, "repo_url") || null;
  const cover_url = text(form, "cover_url") || null;
  const gallery = form.getAll("gallery").map(String).filter(Boolean);

  if (!title || title.length > 120) return { error: "Judul wajib diisi, maksimal 120 huruf." };
  if (!slug) return { error: "Alamat halaman harus berisi huruf atau angka." };
  if (year !== null && !(Number.isInteger(year) && year >= 1990 && year <= 2100)) return { error: "Tahun harus di antara 1990 dan 2100." };
  for (const u of [live_url, repo_url]) if (u && !isHttp(u)) return { error: "Link harus diawali http:// atau https://." };
  if ([cover_url, ...gallery].some((u) => u && !isOwnImage(u))) return { error: "Ada gambar yang bukan dari storage web ini." };

  const row = {
    title, slug, year, live_url, repo_url, cover_url, gallery,
    summary: text(form, "summary"),
    description: text(form, "description").replace(/\r\n/g, "\n"),
    role: text(form, "role"),
    tags: list(form, "tags"),
    published: form.get("published") === "on",
  };

  let stale: string[] = [];
  let result;
  if (id === null) {
    const { data: last } = await supabase.from("projects").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    result = await supabase.from("projects").insert({ ...row, position: (last?.position ?? -1) + 1 }).select("id").single();
  } else {
    const { data: old } = await supabase.from("projects").select("cover_url, gallery").eq("id", id).maybeSingle();
    if (!old) return { error: "Project ini sudah tidak ada." };
    const kept = new Set([cover_url, ...gallery]);
    stale = [old.cover_url, ...old.gallery].filter((u): u is string => !!u && !kept.has(u));
    result = await supabase.from("projects").update(row).eq("id", id).select("id").single();
  }
  if (result.error) {
    return { error: result.error.code === "23505" ? `Alamat "${slug}" sudah dipakai project lain.` : `Gagal menyimpan: ${result.error.message}` };
  }

  await removeImages(supabase, stale);
  updateTag("projects");
  redirect("/admin");
}

export async function deleteProject(id: number): Promise<FormState> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("projects").delete().eq("id", id).select("cover_url, gallery").maybeSingle();
  if (error) return { error: `Gagal menghapus: ${error.message}` };
  if (data) await removeImages(supabase, [data.cover_url, ...data.gallery].filter(Boolean));
  updateTag("projects");
  refresh();
  return {};
}

export async function publishProject(id: number, value: boolean): Promise<FormState> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").update({ published: value === true }).eq("id", id).select("id").single();
  if (error) return { error: `Gagal mengubah: ${error.message}` };
  updateTag("projects");
  refresh();
  return {};
}

export async function moveProject(id: number, step: -1 | 1): Promise<FormState> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("projects").select("id, position").order("position").order("id");
  if (error) return { error: `Gagal mengurutkan: ${error.message}` };
  const from = data.findIndex((p) => p.id === id);
  const to = from + (step === 1 ? 1 : -1);
  if (from < 0 || to < 0 || to >= data.length) return {};
  [data[from], data[to]] = [data[to], data[from]];
  const results = await Promise.all(
    data.flatMap((p, i) => (p.position === i ? [] : [supabase.from("projects").update({ position: i }).eq("id", p.id)])),
  );
  const failed = results.find((r) => r.error);
  updateTag("projects");
  refresh();
  return failed?.error ? { error: `Gagal mengurutkan: ${failed.error.message}` } : {};
}

export async function saveProfile(form: FormData): Promise<FormState> {
  const supabase = await requireAdmin();
  const name = text(form, "name");
  const email = text(form, "email");
  if (!name || name.length > 60) return { error: "Nama wajib diisi, maksimal 60 huruf." };
  const photo_url = text(form, "photo_url") || null;
  if (photo_url && !isOwnImage(photo_url)) return { error: "Foto diri bukan dari storage web ini." };
  if (email && !/^[^\s@?&]+@[^\s@?&]+$/.test(email)) return { error: "Email belum valid." };

  const labels = form.getAll("link_label").map((v) => String(v).trim());
  const urls = form.getAll("link_url").map((v) => String(v).trim());
  const links = labels.map((label, i) => ({ label, url: urls[i] ?? "" })).filter((l) => l.label || l.url);
  if (links.some((l) => !l.label || !isHttp(l.url))) return { error: "Tiap link butuh nama dan alamat yang diawali https://." };

  const education = entries(form, "education");
  const experience = entries(form, "experience");
  if ([...education, ...experience].some((e) => !e.title || !e.place)) return { error: "Tiap baris Education dan Experience butuh judul dan tempat." };

  const { data: old } = await supabase.from("profile").select("photo_url").maybeSingle();
  const { error } = await supabase
    .from("profile")
    .upsert({ id: 1, name, email, links, education, experience, photo_url, contact_text: text(form, "contact_text"), headline: text(form, "headline"), bio: text(form, "bio"), skills: list(form, "skills") })
    .select("id")
    .single();
  if (error) return { error: `Gagal menyimpan: ${error.message}` };
  if (old?.photo_url && old.photo_url !== photo_url) await removeImages(supabase, [old.photo_url]);
  updateTag("profile");
  return { ok: "Profil tersimpan." };
}

async function removeImages(supabase: Awaited<ReturnType<typeof createClient>>, urls: string[]) {
  const paths = urls.filter(isOwnImage).map(pathOf);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}
